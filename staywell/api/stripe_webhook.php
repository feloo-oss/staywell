<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    api_error(405, 'Method not allowed.');
}

$secret = getenv('STRIPE_WEBHOOK_SECRET');
if (!is_string($secret) || !str_starts_with($secret, 'whsec_')) {
    api_error(503, 'Payment webhooks are not configured.');
}
$stream = fopen('php://input', 'rb');
if ($stream === false) {
    api_error(400, 'Webhook body could not be read.');
}
$payload = stream_get_contents($stream, 1048577);
fclose($stream);
if ($payload === false || strlen($payload) > 1048576) {
    api_error(413, 'Webhook body is too large.');
}

$signatureHeader = $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '';
$timestamp = null;
$signatures = [];
foreach (explode(',', $signatureHeader) as $part) {
    [$key, $value] = array_pad(explode('=', trim($part), 2), 2, '');
    if ($key === 't' && ctype_digit($value)) {
        $timestamp = (int) $value;
    } elseif ($key === 'v1' && preg_match('/^[a-f0-9]{64}$/', $value)) {
        $signatures[] = $value;
    }
}
if ($timestamp === null || abs(time() - $timestamp) > 300 || $signatures === []) {
    api_error(400, 'Invalid webhook signature.');
}
$expected = hash_hmac('sha256', $timestamp . '.' . $payload, $secret);
$valid = false;
foreach ($signatures as $signature) {
    if (hash_equals($expected, $signature)) {
        $valid = true;
        break;
    }
}
if (!$valid) {
    api_error(400, 'Invalid webhook signature.');
}

$event = json_decode($payload, true);
if (!is_array($event) || !isset($event['id'], $event['type'], $event['data']['object'])) {
    api_error(400, 'Invalid webhook event.');
}

try {
    $db = api_db();
    $db->beginTransaction();
    $received = $db->prepare('INSERT OR IGNORE INTO webhook_events (event_id) VALUES (:id)');
    $received->execute([':id' => (string) $event['id']]);
    if ($received->rowCount() === 0) {
        $db->commit();
        api_json(200, ['received' => true, 'duplicate' => true]);
    }

    $object = $event['data']['object'];
    $type = (string) $event['type'];
    if ($type === 'checkout.session.completed' && ($object['payment_status'] ?? '') === 'paid') {
        $sessionId = (string) ($object['id'] ?? '');
        $bookingId = filter_var($object['metadata']['booking_id'] ?? null, FILTER_VALIDATE_INT);
        $payment = $db->prepare(
            'SELECT id, booking_id, amount_cents, currency FROM payments WHERE checkout_session_id = :session_id'
        );
        $payment->execute([':session_id' => $sessionId]);
        $row = $payment->fetch();
        if (!$row || !is_int($bookingId) || (int) $row['booking_id'] !== $bookingId
            || (int) $row['amount_cents'] !== (int) ($object['amount_total'] ?? -1)
            || strtolower($row['currency']) !== strtolower((string) ($object['currency'] ?? ''))
            || !is_string($object['payment_intent'] ?? null)) {
            throw new RuntimeException('Stripe checkout session did not match a pending Staywell payment.');
        }
        $db->prepare(
            'UPDATE payments SET payment_intent_id = :intent, status = "paid", updated_at = CURRENT_TIMESTAMP
             WHERE id = :id'
        )->execute([':intent' => (string) ($object['payment_intent'] ?? ''), ':id' => (int) $row['id']]);
        $db->prepare('UPDATE bookings SET payment_status = "paid", updated_at = CURRENT_TIMESTAMP WHERE id = :id')
            ->execute([':id' => $bookingId]);
    } elseif (in_array($type, ['checkout.session.expired', 'checkout.session.async_payment_failed'], true)) {
        $sessionId = (string) ($object['id'] ?? '');
        $payment = $db->prepare('SELECT id, booking_id FROM payments WHERE checkout_session_id = :session_id');
        $payment->execute([':session_id' => $sessionId]);
        $row = $payment->fetch();
        if ($row) {
            $failed = $db->prepare('UPDATE payments SET status = "failed", updated_at = CURRENT_TIMESTAMP WHERE id = :id AND status = "checkout_pending"');
            $failed->execute([':id' => (int) $row['id']]);
            if ($failed->rowCount() === 1) {
                $db->prepare('UPDATE bookings SET payment_status = "failed", updated_at = CURRENT_TIMESTAMP WHERE id = :id AND payment_status = "checkout_pending"')
                    ->execute([':id' => (int) $row['booking_id']]);
            }
        }
    } elseif ($type === 'charge.refunded') {
        $intentId = (string) ($object['payment_intent'] ?? '');
        if ($intentId !== '') {
            $paymentQuery = $db->prepare('SELECT id, booking_id, amount_cents FROM payments WHERE payment_intent_id = :intent');
            $paymentQuery->execute([':intent' => $intentId]);
            $payment = $paymentQuery->fetch();
            if ($payment) {
                $refundedCents = min((int) $payment['amount_cents'], max(0, (int) ($object['amount_refunded'] ?? 0)));
                $status = $refundedCents >= (int) $payment['amount_cents'] ? 'refunded' : 'partially_refunded';
                $db->prepare(
                    'UPDATE payments SET refunded_cents = :refunded, status = :status, updated_at = CURRENT_TIMESTAMP WHERE id = :id'
                )->execute([':refunded' => $refundedCents, ':status' => $status, ':id' => (int) $payment['id']]);
                $db->prepare('UPDATE bookings SET payment_status = :status, updated_at = CURRENT_TIMESTAMP WHERE id = :id')
                    ->execute([':status' => $status, ':id' => (int) $payment['booking_id']]);
            }
        }
    } elseif ($type === 'payment_intent.payment_failed') {
        $intentId = (string) ($object['id'] ?? '');
        if ($intentId !== '') {
            $pendingPayment = $db->prepare('SELECT id, booking_id FROM payments WHERE payment_intent_id = :intent AND status = "checkout_pending"');
            $pendingPayment->execute([':intent' => $intentId]);
            $pending = $pendingPayment->fetch();
            if ($pending) {
                $db->prepare('UPDATE payments SET status = "failed", updated_at = CURRENT_TIMESTAMP WHERE id = :id')
                    ->execute([':id' => (int) $pending['id']]);
                $db->prepare('UPDATE bookings SET payment_status = "failed", updated_at = CURRENT_TIMESTAMP WHERE id = :id AND payment_status = "checkout_pending"')
                    ->execute([':id' => (int) $pending['booking_id']]);
            }
        }
    }
    $db->commit();
    api_json(200, ['received' => true]);
} catch (Throwable $error) {
    if (isset($db) && $db instanceof PDO && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log('Staywell Stripe webhook error: ' . $error->getMessage());
    api_error(500, 'The payment event could not be processed.');
}
