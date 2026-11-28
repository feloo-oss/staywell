<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

header('X-Frame-Options: DENY');
header('Referrer-Policy: same-origin');
header('Permissions-Policy: camera=(), microphone=(), geolocation=()');

if (!api_https_enabled() && !in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
    api_error(400, 'HTTPS is required for Staywell API requests.');
}

api_start_session();

try {
    $db = api_db();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $action = $_GET['action'] ?? '';

    if ($method === 'GET' && $action === 'csrf') {
        api_json(200, ['csrf_token' => $_SESSION['csrf_token']]);
    }

    if ($method === 'GET' && $action === 'session') {
        $userId = $_SESSION['user_id'] ?? null;
        if (!is_int($userId)) {
            api_json(200, ['user' => null]);
        }
        $user = $db->prepare('SELECT id, email, role, must_change_password FROM users WHERE id = :id');
        $user->execute([':id' => $userId]);
        $userData = $user->fetch() ?: null;
        if ($userData) {
            $userData['must_change_password'] = (bool) $userData['must_change_password'];
        }
        api_json(200, ['user' => $userData]);
    }

    if ($method === 'POST') {
        api_require_csrf();
    }

    if ($method === 'POST' && $action === 'admin_login') {
        api_rate_limit_login($db);
        $data = api_request_data();
        $email = strtolower(trim((string) ($data['email'] ?? '')));
        $password = (string) ($data['password'] ?? '');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) > 1024) {
            api_error(422, 'Enter a valid email address and password.');
        }
        $query = $db->prepare('SELECT id, email, password_hash, role, must_change_password FROM users WHERE email = :email COLLATE NOCASE');
        $query->execute([':email' => $email]);
        $user = $query->fetch();
        if (!$user || $user['role'] !== 'admin' || !password_verify($password, $user['password_hash'])) {
            api_error(401, 'Email or password is incorrect.');
        }
        $addressHash = hash('sha256', api_client_ip());
        $db->prepare('DELETE FROM login_attempts WHERE address_hash = :hash')->execute([':hash' => $addressHash]);
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $user['id'];
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        api_json(200, [
            'user' => [
                'id' => (int) $user['id'],
                'email' => $user['email'],
                'role' => $user['role'],
                'must_change_password' => (bool) $user['must_change_password'],
            ],
            'csrf_token' => $_SESSION['csrf_token'],
        ]);
    }

    if ($method === 'POST' && $action === 'admin_change_password') {
        $admin = api_require_admin($db, true);
        $data = api_request_data();
        $currentPassword = (string) ($data['current_password'] ?? '');
        $newPassword = (string) ($data['new_password'] ?? '');
        $passwordQuery = $db->prepare('SELECT password_hash FROM users WHERE id = :id');
        $passwordQuery->execute([':id' => (int) $admin['id']]);
        $passwordHash = (string) $passwordQuery->fetchColumn();
        if (!password_verify($currentPassword, $passwordHash)
            || strlen($newPassword) < 16 || strlen($newPassword) > 1024
            || password_verify($newPassword, $passwordHash)) {
            api_error(422, 'Enter your current password and choose a different password with at least 16 characters.');
        }
        $db->beginTransaction();
        $db->prepare('UPDATE users SET password_hash = :password_hash, must_change_password = 0 WHERE id = :id')
            ->execute([':password_hash' => password_hash($newPassword, PASSWORD_DEFAULT), ':id' => (int) $admin['id']]);
        api_audit($db, (int) $admin['id'], 'admin_password_changed', 'user', (int) $admin['id']);
        $db->commit();
        session_regenerate_id(true);
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        api_json(200, [
            'user' => [
                'id' => (int) $admin['id'],
                'email' => $admin['email'],
                'role' => $admin['role'],
                'must_change_password' => false,
            ],
            'csrf_token' => $_SESSION['csrf_token'],
        ]);
    }

    if ($method === 'POST' && $action === 'admin_logout') {
        api_require_admin($db, true);
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', [
                'expires' => time() - 42000,
                'path' => $params['path'],
                'secure' => $params['secure'],
                'httponly' => $params['httponly'],
                'samesite' => $params['samesite'] ?? 'Strict',
            ]);
        }
        session_destroy();
        api_json(200, ['ok' => true]);
    }

    if ($method === 'GET' && $action === 'hotel_reviews') {
        $hotelId = (string) ($_GET['hotel_id'] ?? '');
        $hotelQuery = $db->prepare('SELECT 1 FROM hotels WHERE id = :id');
        $hotelQuery->execute([':id' => $hotelId]);
        if (!$hotelQuery->fetchColumn()) {
            api_error(404, 'Stay not found.');
        }
        $summary = $db->prepare(
            'SELECT COALESCE(AVG(rating), 0) AS average_rating, COUNT(*) AS review_count
             FROM guest_reviews WHERE hotel_id = :hotel_id'
        );
        $summary->execute([':hotel_id' => $hotelId]);
        $reviews = $db->prepare(
            'SELECT substr(b.guest_name, 1, 1) || "." AS guest_name, r.rating, r.comment, r.created_at
             FROM guest_reviews r JOIN bookings b ON b.id = r.booking_id
             WHERE r.hotel_id = :hotel_id ORDER BY r.created_at DESC LIMIT 100'
        );
        $reviews->execute([':hotel_id' => $hotelId]);
        api_json(200, ['summary' => $summary->fetch(), 'reviews' => $reviews->fetchAll()]);
    }

    if ($method === 'POST' && $action === 'review_create') {
        api_rate_limit($db, 'review_create', 10, 3600);
        $data = api_request_data();
        $token = (string) ($data['guest_token'] ?? '');
        $hotelId = (string) ($data['hotel_id'] ?? '');
        $rating = filter_var($data['rating'] ?? null, FILTER_VALIDATE_INT);
        $comment = trim((string) ($data['comment'] ?? ''));
        if (!preg_match('/^[a-f0-9]{64}$/', $token) || !is_int($rating) || $rating < 1 || $rating > 5
            || $comment === '' || strlen($comment) > 1000) {
            api_error(422, 'A valid booking, 1–5 star rating, and comment up to 1,000 characters are required.');
        }
        $bookingQuery = $db->prepare(
            'SELECT id, hotel_id, status, payment_status, check_out FROM bookings WHERE guest_token_hash = :token'
        );
        $bookingQuery->execute([':token' => hash('sha256', $token)]);
        $booking = $bookingQuery->fetch();
        if (!$booking || $booking['hotel_id'] !== $hotelId || $booking['status'] !== 'approved'
            || $booking['payment_status'] !== 'paid' || $booking['check_out'] > gmdate('Y-m-d')) {
            api_error(403, 'Reviews are available after a paid, completed stay.');
        }
        $existing = $db->prepare('SELECT 1 FROM guest_reviews WHERE booking_id = :booking_id');
        $existing->execute([':booking_id' => (int) $booking['id']]);
        if ($existing->fetchColumn()) {
            api_error(409, 'A review has already been submitted for this stay.');
        }
        $insert = $db->prepare(
            'INSERT INTO guest_reviews (booking_id, hotel_id, rating, comment)
             VALUES (:booking_id, :hotel_id, :rating, :comment)'
        );
        $insert->execute([
            ':booking_id' => (int) $booking['id'],
            ':hotel_id' => $hotelId,
            ':rating' => $rating,
            ':comment' => $comment,
        ]);
        api_json(201, ['review_id' => (int) $db->lastInsertId()]);
    }

    if ($method === 'POST' && $action === 'product_feedback') {
        api_rate_limit($db, 'product_feedback', 5, 3600);
        $data = api_request_data();
        $type = (string) ($data['stakeholder_type'] ?? '');
        $message = trim((string) ($data['message'] ?? ''));
        if (!in_array($type, ['guest', 'hotel_manager'], true) || $message === '' || strlen($message) > 1000) {
            api_error(422, 'Choose whether you are a guest or hotel manager and enter feedback up to 1,000 characters.');
        }
        $insert = $db->prepare(
            'INSERT INTO stakeholder_feedback (stakeholder_type, message) VALUES (:type, :message)'
        );
        $insert->execute([':type' => $type, ':message' => $message]);
        api_json(201, ['feedback_id' => (int) $db->lastInsertId()]);
    }

    if ($method === 'POST' && $action === 'booking_create') {
        api_rate_limit($db, 'booking_create', 10, 3600);
        $data = api_request_data();
        $name = trim((string) ($data['name'] ?? ''));
        $email = strtolower(trim((string) ($data['email'] ?? '')));
        $hotelId = (string) ($data['hotel_id'] ?? '');
        $checkIn = (string) ($data['check_in'] ?? '');
        $checkOut = (string) ($data['check_out'] ?? '');
        $guests = filter_var($data['guests'] ?? null, FILTER_VALIDATE_INT);
        if ($name === '' || strlen($name) > 80 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254) {
            api_error(422, 'Enter your name and a valid email address.');
        }
        if (!is_int($guests) || $guests < 1 || $guests > 4) {
            api_error(422, 'Choose between 1 and 4 guests.');
        }
        $start = DateTimeImmutable::createFromFormat('!Y-m-d', $checkIn);
        $end = DateTimeImmutable::createFromFormat('!Y-m-d', $checkOut);
        $today = new DateTimeImmutable('today');
        if (!$start || !$end || $start->format('Y-m-d') !== $checkIn || $end->format('Y-m-d') !== $checkOut || $start < $today || $end <= $start) {
            api_error(422, 'Choose valid future check-in and check-out dates.');
        }
        $hotelQuery = $db->prepare('SELECT id, nightly_rate_cents FROM hotels WHERE id = :id');
        $hotelQuery->execute([':id' => $hotelId]);
        $hotel = $hotelQuery->fetch();
        if (!$hotel) {
            api_error(422, 'That stay is no longer available.');
        }
        $db->exec('BEGIN IMMEDIATE');
        $availability = $db->prepare(
            'SELECT 1 FROM bookings
             WHERE hotel_id = :hotel_id AND status = "approved"
               AND check_in < :check_out AND check_out > :check_in
             LIMIT 1'
        );
        $availability->execute([
            ':hotel_id' => $hotelId,
            ':check_in' => $checkIn,
            ':check_out' => $checkOut,
        ]);
        if ($availability->fetchColumn()) {
            $db->rollBack();
            api_error(409, 'Those dates are already requested or booked. Choose different dates.');
        }
        $nights = (int) $start->diff($end)->days;
        if ($nights < 1 || $nights > 60) {
            api_error(422, 'A stay must be between 1 and 60 nights.');
        }
        $totalCents = (int) $hotel['nightly_rate_cents'] * $nights;
        $guestToken = bin2hex(random_bytes(32));
        $confirmation = 'SW-' . strtoupper(bin2hex(random_bytes(5)));
        $insert = $db->prepare(
            'INSERT INTO bookings
             (confirmation_code, guest_token_hash, guest_name, guest_email, hotel_id, check_in, check_out, guests, nights, total_cents)
             VALUES (:confirmation, :token_hash, :name, :email, :hotel_id, :check_in, :check_out, :guests, :nights, :total)'
        );
        $insert->execute([
            ':confirmation' => $confirmation,
            ':token_hash' => hash('sha256', $guestToken),
            ':name' => $name,
            ':email' => $email,
            ':hotel_id' => $hotelId,
            ':check_in' => $checkIn,
            ':check_out' => $checkOut,
            ':guests' => $guests,
            ':nights' => $nights,
            ':total' => $totalCents,
        ]);
        $bookingId = (int) $db->lastInsertId();
        $db->commit();
        api_json(201, [
            'booking' => [
                'id' => $bookingId,
                'confirmation' => $confirmation,
                'hotel_id' => $hotelId,
                'check_in' => $checkIn,
                'check_out' => $checkOut,
                'guests' => $guests,
                'nights' => $nights,
                'total_cents' => $totalCents,
                'status' => 'pending',
                'payment_status' => 'unpaid',
                'created_at' => gmdate(DATE_ATOM),
            ],
            'guest_token' => $guestToken,
        ]);
    }

    if ($method === 'POST' && $action === 'booking_status') {
        $data = api_request_data();
        $token = (string) ($data['guest_token'] ?? '');
        if (!preg_match('/^[a-f0-9]{64}$/', $token)) {
            api_error(422, 'A valid booking access token is required.');
        }
        $query = $db->prepare(
            'SELECT b.confirmation_code, b.hotel_id, b.check_in, b.check_out, b.guests, b.nights, b.total_cents,
                    b.currency, b.status, b.payment_status, b.created_at, h.name AS hotel_name,
                    CASE WHEN b.status = "approved" AND b.payment_status = "paid" AND b.check_out <= :today
                         THEN 1 ELSE 0 END AS can_review,
                    EXISTS (SELECT 1 FROM guest_reviews r WHERE r.booking_id = b.id) AS has_review
             FROM bookings b JOIN hotels h ON h.id = b.hotel_id WHERE b.guest_token_hash = :token'
        );
        $query->execute([':today' => gmdate('Y-m-d'), ':token' => hash('sha256', $token)]);
        $booking = $query->fetch();
        if (!$booking) {
            api_error(404, 'Booking not found.');
        }
        $booking['can_review'] = (bool) $booking['can_review'];
        $booking['has_review'] = (bool) $booking['has_review'];
        api_json(200, ['booking' => $booking]);
    }

    if ($method === 'POST' && $action === 'service_request') {
        api_rate_limit($db, 'service_request', 30, 3600);
        $data = api_request_data();
        $token = (string) ($data['guest_token'] ?? '');
        $type = (string) ($data['type'] ?? '');
        $details = trim((string) ($data['details'] ?? ''));
        if (!preg_match('/^[a-f0-9]{64}$/', $token)) {
            api_error(422, 'A valid booking access token is required.');
        }
        if (!in_array($type, ['food', 'housekeeping', 'accessibility', 'other'], true) || $details === '' || strlen($details) > 1000) {
            api_error(422, 'Choose a request type and enter details (up to 1,000 characters).');
        }
        $bookingQuery = $db->prepare('SELECT id, status FROM bookings WHERE guest_token_hash = :token');
        $bookingQuery->execute([':token' => hash('sha256', $token)]);
        $booking = $bookingQuery->fetch();
        if (!$booking || in_array($booking['status'], ['rejected', 'cancelled'], true)) {
            api_error(404, 'An active booking is required for a service request.');
        }
        $insert = $db->prepare(
            'INSERT INTO service_requests (booking_id, request_type, details) VALUES (:booking_id, :type, :details)'
        );
        $insert->execute([':booking_id' => (int) $booking['id'], ':type' => $type, ':details' => $details]);
        api_json(201, ['request_id' => (int) $db->lastInsertId(), 'status' => 'pending']);
    }

    if ($method === 'POST' && $action === 'payment_checkout') {
        api_rate_limit($db, 'payment_checkout', 20, 3600);
        $data = api_request_data();
        $token = (string) ($data['guest_token'] ?? '');
        if (!preg_match('/^[a-f0-9]{64}$/', $token)) {
            api_error(422, 'A valid booking access token is required.');
        }
        $query = $db->prepare(
            'SELECT b.id, b.status, b.payment_status, b.total_cents, b.currency, b.check_in, b.check_out,
                    h.name AS hotel_name
             FROM bookings b JOIN hotels h ON h.id = b.hotel_id WHERE b.guest_token_hash = :token'
        );
        $query->execute([':token' => hash('sha256', $token)]);
        $booking = $query->fetch();
        if (!$booking || $booking['status'] !== 'approved') {
            api_error(409, 'Payment is available after the booking is approved.');
        }
        if ($booking['payment_status'] === 'checkout_pending') {
            $existingQuery = $db->prepare(
                'SELECT id, checkout_session_id FROM payments
                 WHERE booking_id = :booking_id AND status = "checkout_pending"
                 ORDER BY id DESC LIMIT 1'
            );
            $existingQuery->execute([':booking_id' => (int) $booking['id']]);
            $existing = $existingQuery->fetch();
            if ($existing) {
                $session = api_stripe_request('GET', 'checkout/sessions/' . rawurlencode($existing['checkout_session_id']));
                if (($session['status'] ?? '') === 'open' && is_string($session['url'] ?? null)) {
                    api_json(200, ['checkout_url' => $session['url']]);
                }
                if (($session['status'] ?? '') === 'complete') {
                    api_error(409, 'Payment is being confirmed. Refresh the booking status in a moment.');
                }
                $db->beginTransaction();
                $db->prepare('UPDATE payments SET status = "failed", updated_at = CURRENT_TIMESTAMP WHERE id = :id')
                    ->execute([':id' => (int) $existing['id']]);
                $db->prepare('UPDATE bookings SET payment_status = "failed", updated_at = CURRENT_TIMESTAMP WHERE id = :id')
                    ->execute([':id' => (int) $booking['id']]);
                $db->commit();
                $booking['payment_status'] = 'failed';
            } else {
                api_error(409, 'Payment is being prepared. Refresh the booking status in a moment.');
            }
        }
        if (!in_array($booking['payment_status'], ['unpaid', 'failed'], true)) {
            api_error(409, 'A payment for this booking is already processing or complete.');
        }
        $publicUrl = rtrim((string) getenv('STAYWELL_PUBLIC_URL'), '/');
        $parts = parse_url($publicUrl);
        $isLocal = is_array($parts) && in_array($parts['host'] ?? '', ['localhost', '127.0.0.1'], true);
        if (!is_array($parts) || !isset($parts['host']) || isset($parts['user']) || isset($parts['pass'])
            || isset($parts['query']) || isset($parts['fragment'])
            || ($parts['scheme'] ?? '') !== 'https' && !$isLocal) {
            api_error(503, 'The public HTTPS address is not configured for checkout.');
        }
        $countQuery = $db->prepare('SELECT COUNT(*) FROM payments WHERE booking_id = :booking_id');
        $countQuery->execute([':booking_id' => (int) $booking['id']]);
        $attempt = (int) $countQuery->fetchColumn() + 1;
        $checkout = api_stripe_request('POST', 'checkout/sessions', [
            'mode' => 'payment',
            'success_url' => $publicUrl . '/HOME.html?payment=success',
            'cancel_url' => $publicUrl . '/HOME.html?payment=cancelled',
            'client_reference_id' => (string) $booking['id'],
            'metadata[booking_id]' => (string) $booking['id'],
            'line_items[0][price_data][currency]' => $booking['currency'],
            'line_items[0][price_data][unit_amount]' => (string) $booking['total_cents'],
            'line_items[0][price_data][product_data][name]' => $booking['hotel_name'] . ' (' . $booking['check_in'] . ' to ' . $booking['check_out'] . ')',
            'line_items[0][quantity]' => '1',
        ], 'staywell-booking-' . $booking['id'] . '-attempt-' . $attempt);
        if (!isset($checkout['id'], $checkout['url']) || !is_string($checkout['id']) || !is_string($checkout['url'])) {
            api_error(502, 'The payment provider returned an invalid checkout session.');
        }
        $db->beginTransaction();
        $insert = $db->prepare(
            'INSERT INTO payments (booking_id, checkout_session_id, checkout_url, amount_cents, currency, status)
             VALUES (:booking_id, :session_id, :checkout_url, :amount, :currency, :status)'
        );
        $insert->execute([
            ':booking_id' => (int) $booking['id'],
            ':session_id' => $checkout['id'],
            ':checkout_url' => $checkout['url'],
            ':amount' => (int) $booking['total_cents'],
            ':currency' => $booking['currency'],
            ':status' => 'checkout_pending',
        ]);
        $db->prepare('UPDATE bookings SET payment_status = :status, updated_at = CURRENT_TIMESTAMP WHERE id = :id')
            ->execute([':status' => 'checkout_pending', ':id' => (int) $booking['id']]);
        $db->commit();
        api_json(200, ['checkout_url' => $checkout['url']]);
    }

    if ($method === 'GET' && in_array($action, ['admin_bookings', 'admin_requests', 'finance', 'admin_inventory', 'admin_feedback'], true)) {
        $admin = api_require_admin($db);
        if ($action === 'admin_bookings') {
            $rows = $db->query(
                'SELECT b.id, b.confirmation_code, b.guest_name, b.guest_email, h.name AS hotel_name,
                        b.check_in, b.check_out, b.guests, b.nights, b.total_cents, b.currency,
                        b.status, b.payment_status, b.created_at
                 FROM bookings b JOIN hotels h ON h.id = b.hotel_id
                 ORDER BY CASE b.status WHEN "pending" THEN 0 ELSE 1 END, b.created_at DESC LIMIT 500'
            )->fetchAll();
            api_json(200, ['bookings' => $rows]);
        }
        if ($action === 'admin_requests') {
            $rows = $db->query(
                'SELECT r.id, r.request_type, r.details, r.status, r.created_at,
                        b.confirmation_code, b.guest_name, b.guest_email, h.name AS hotel_name
                 FROM service_requests r
                 JOIN bookings b ON b.id = r.booking_id
                 JOIN hotels h ON h.id = b.hotel_id
                 ORDER BY CASE r.status WHEN "pending" THEN 0 ELSE 1 END, r.created_at DESC LIMIT 500'
            )->fetchAll();
            api_json(200, ['requests' => $rows]);
        }
        if ($action === 'admin_inventory') {
            $items = $db->query(
                'SELECT i.id, i.hotel_id, h.name AS hotel_name, i.name, i.category, i.unit, i.supplier,
                        i.on_hand, i.reorder_level, i.reorder_quantity, i.updated_at
                 FROM inventory_items i JOIN hotels h ON h.id = i.hotel_id
                 ORDER BY h.name, i.name'
            )->fetchAll();
            $orders = $db->query(
                'SELECT p.id, p.inventory_item_id, p.quantity, p.status, p.created_at, p.updated_at, p.received_at,
                        i.name AS item_name, i.unit, i.supplier, h.name AS hotel_name
                 FROM purchase_orders p JOIN inventory_items i ON i.id = p.inventory_item_id
                 JOIN hotels h ON h.id = i.hotel_id
                 ORDER BY CASE p.status WHEN "ordered" THEN 0 ELSE 1 END, p.created_at DESC LIMIT 300'
            )->fetchAll();
            $hotels = $db->query('SELECT id, name FROM hotels ORDER BY name')->fetchAll();
            api_json(200, ['items' => $items, 'orders' => $orders, 'hotels' => $hotels]);
        }
        if ($action === 'admin_feedback') {
            $rows = $db->query(
                'SELECT id, stakeholder_type, message, status, created_at, updated_at
                 FROM stakeholder_feedback
                 ORDER BY CASE status WHEN "submitted" THEN 0 WHEN "in_progress" THEN 1 ELSE 2 END,
                          created_at DESC LIMIT 500'
            )->fetchAll();
            api_json(200, ['feedback' => $rows]);
        }
        $summary = $db->query(
            'SELECT
                (SELECT COUNT(*) FROM bookings) AS booking_count,
                (SELECT COUNT(*) FROM bookings WHERE status = "pending") AS pending_bookings,
                (SELECT COALESCE(SUM(amount_cents - refunded_cents), 0) FROM payments WHERE status IN ("paid", "partially_refunded", "refunded")) AS net_cents,
                (SELECT COALESCE(SUM(refunded_cents), 0) FROM payments) AS refunded_cents,
                (SELECT COUNT(*) FROM payments WHERE status = "checkout_pending") AS pending_payments,
                (SELECT COUNT(*) FROM payments WHERE status = "refund_pending") AS pending_refunds,
                (SELECT COUNT(*) FROM service_requests WHERE status = "pending") AS pending_requests'
        )->fetch();
        $payments = $db->query(
            'SELECT p.id, p.booking_id, p.checkout_session_id, p.payment_intent_id, p.amount_cents, p.refunded_cents,
                    p.currency, p.status, p.created_at, b.confirmation_code, b.guest_name, b.guest_email,
                    h.name AS hotel_name
             FROM payments p
             JOIN bookings b ON b.id = p.booking_id
             JOIN hotels h ON h.id = b.hotel_id
             ORDER BY p.created_at DESC LIMIT 500'
        )->fetchAll();
        api_json(200, ['summary' => $summary, 'payments' => $payments, 'admin' => $admin['email']]);
    }

    if ($method === 'POST' && in_array($action, [
        'inventory_item_create', 'inventory_item_update', 'procurement_order_create',
        'procurement_order_receive', 'procurement_order_cancel', 'feedback_status',
    ], true)) {
        $admin = api_require_admin($db);
        $data = api_request_data();
        if ($action === 'inventory_item_create') {
            $hotelId = (string) ($data['hotel_id'] ?? '');
            $name = trim((string) ($data['name'] ?? ''));
            $category = trim((string) ($data['category'] ?? ''));
            $unit = trim((string) ($data['unit'] ?? ''));
            $supplier = trim((string) ($data['supplier'] ?? ''));
            $onHand = filter_var($data['on_hand'] ?? null, FILTER_VALIDATE_INT);
            $reorderLevel = filter_var($data['reorder_level'] ?? null, FILTER_VALIDATE_INT);
            $reorderQuantity = filter_var($data['reorder_quantity'] ?? null, FILTER_VALIDATE_INT);
            $hotelQuery = $db->prepare('SELECT 1 FROM hotels WHERE id = :id');
            $hotelQuery->execute([':id' => $hotelId]);
            if (!$hotelQuery->fetchColumn() || $name === '' || strlen($name) > 100
                || $category === '' || strlen($category) > 60 || $unit === '' || strlen($unit) > 30
                || strlen($supplier) > 120 || !is_int($onHand) || $onHand < 0 || $onHand > 1000000
                || !is_int($reorderLevel) || $reorderLevel < 0 || $reorderLevel > 1000000
                || !is_int($reorderQuantity) || $reorderQuantity < 1 || $reorderQuantity > 1000000) {
                api_error(422, 'Enter a property, item, category, unit, stock count, reorder level, and positive reorder quantity.');
            }
            $db->exec('BEGIN IMMEDIATE');
            $exists = $db->prepare('SELECT 1 FROM inventory_items WHERE hotel_id = :hotel_id AND name = :name COLLATE NOCASE');
            $exists->execute([':hotel_id' => $hotelId, ':name' => $name]);
            if ($exists->fetchColumn()) {
                $db->rollBack();
                api_error(409, 'That inventory item already exists for this property.');
            }
            $insert = $db->prepare(
                'INSERT INTO inventory_items
                    (hotel_id, name, category, unit, supplier, on_hand, reorder_level, reorder_quantity)
                 VALUES (:hotel_id, :name, :category, :unit, :supplier, :on_hand, :reorder_level, :reorder_quantity)'
            );
            $insert->execute([
                ':hotel_id' => $hotelId,
                ':name' => $name,
                ':category' => $category,
                ':unit' => $unit,
                ':supplier' => $supplier,
                ':on_hand' => $onHand,
                ':reorder_level' => $reorderLevel,
                ':reorder_quantity' => $reorderQuantity,
            ]);
            $id = (int) $db->lastInsertId();
            api_audit($db, (int) $admin['id'], 'inventory_item_created', 'inventory_item', $id);
            $db->commit();
            api_json(201, ['id' => $id]);
        }
        if ($action === 'inventory_item_update') {
            $id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
            $onHand = filter_var($data['on_hand'] ?? null, FILTER_VALIDATE_INT);
            $reorderLevel = filter_var($data['reorder_level'] ?? null, FILTER_VALIDATE_INT);
            $reorderQuantity = filter_var($data['reorder_quantity'] ?? null, FILTER_VALIDATE_INT);
            if (!is_int($id) || !is_int($onHand) || $onHand < 0 || $onHand > 1000000
                || !is_int($reorderLevel) || $reorderLevel < 0 || $reorderLevel > 1000000
                || !is_int($reorderQuantity) || $reorderQuantity < 1 || $reorderQuantity > 1000000) {
                api_error(422, 'Enter a valid stock count, reorder level, and positive reorder quantity.');
            }
            $db->exec('BEGIN IMMEDIATE');
            $update = $db->prepare(
                'UPDATE inventory_items
                 SET on_hand = :on_hand, reorder_level = :reorder_level, reorder_quantity = :reorder_quantity,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = :id'
            );
            $update->execute([
                ':on_hand' => $onHand,
                ':reorder_level' => $reorderLevel,
                ':reorder_quantity' => $reorderQuantity,
                ':id' => $id,
            ]);
            if ($update->rowCount() !== 1) {
                $db->rollBack();
                api_error(404, 'Inventory item not found.');
            }
            api_audit($db, (int) $admin['id'], 'inventory_count_updated', 'inventory_item', $id, [
                'on_hand' => $onHand,
                'reorder_level' => $reorderLevel,
                'reorder_quantity' => $reorderQuantity,
            ]);
            $db->commit();
            api_json(200, ['id' => $id]);
        }
        if ($action === 'procurement_order_create') {
            $itemId = filter_var($data['inventory_item_id'] ?? null, FILTER_VALIDATE_INT);
            $quantity = filter_var($data['quantity'] ?? null, FILTER_VALIDATE_INT);
            if (!is_int($itemId) || !is_int($quantity) || $quantity < 1 || $quantity > 1000000) {
                api_error(422, 'Choose an inventory item and a positive order quantity.');
            }
            $db->exec('BEGIN IMMEDIATE');
            $itemQuery = $db->prepare('SELECT 1 FROM inventory_items WHERE id = :id');
            $itemQuery->execute([':id' => $itemId]);
            if (!$itemQuery->fetchColumn()) {
                $db->rollBack();
                api_error(404, 'Inventory item not found.');
            }
            $insert = $db->prepare(
                'INSERT INTO purchase_orders (inventory_item_id, quantity, created_by)
                 VALUES (:item_id, :quantity, :created_by)'
            );
            $insert->execute([':item_id' => $itemId, ':quantity' => $quantity, ':created_by' => (int) $admin['id']]);
            $id = (int) $db->lastInsertId();
            api_audit($db, (int) $admin['id'], 'purchase_order_created', 'purchase_order', $id, ['quantity' => $quantity]);
            $db->commit();
            api_json(201, ['id' => $id]);
        }
        if ($action === 'procurement_order_receive') {
            $id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
            if (!is_int($id)) {
                api_error(422, 'Choose a valid purchase order.');
            }
            $db->exec('BEGIN IMMEDIATE');
            $orderQuery = $db->prepare(
                'SELECT inventory_item_id, quantity FROM purchase_orders WHERE id = :id AND status = "ordered"'
            );
            $orderQuery->execute([':id' => $id]);
            $order = $orderQuery->fetch();
            if (!$order) {
                $db->rollBack();
                api_error(409, 'That order is no longer awaiting receipt.');
            }
            $addStock = $db->prepare(
                'UPDATE inventory_items SET on_hand = on_hand + :quantity, updated_at = CURRENT_TIMESTAMP
                 WHERE id = :item_id AND on_hand <= 1000000 - :quantity'
            );
            $addStock->execute([':quantity' => (int) $order['quantity'], ':item_id' => (int) $order['inventory_item_id']]);
            if ($addStock->rowCount() !== 1) {
                $db->rollBack();
                api_error(409, 'Receiving this order would exceed the supported inventory count.');
            }
            $db->prepare(
                'UPDATE purchase_orders SET status = "received", received_at = CURRENT_TIMESTAMP,
                 updated_at = CURRENT_TIMESTAMP WHERE id = :id'
            )->execute([':id' => $id]);
            api_audit($db, (int) $admin['id'], 'purchase_order_received', 'purchase_order', $id, [
                'quantity' => (int) $order['quantity'],
            ]);
            $db->commit();
            api_json(200, ['id' => $id, 'status' => 'received']);
        }
        if ($action === 'procurement_order_cancel') {
            $id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
            if (!is_int($id)) {
                api_error(422, 'Choose a valid purchase order.');
            }
            $db->exec('BEGIN IMMEDIATE');
            $update = $db->prepare(
                'UPDATE purchase_orders SET status = "cancelled", updated_at = CURRENT_TIMESTAMP
                 WHERE id = :id AND status = "ordered"'
            );
            $update->execute([':id' => $id]);
            if ($update->rowCount() !== 1) {
                $db->rollBack();
                api_error(409, 'That order can no longer be cancelled.');
            }
            api_audit($db, (int) $admin['id'], 'purchase_order_cancelled', 'purchase_order', $id);
            $db->commit();
            api_json(200, ['id' => $id, 'status' => 'cancelled']);
        }
        $feedbackId = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
        $status = (string) ($data['status'] ?? '');
        if (!is_int($feedbackId) || !in_array($status, ['submitted', 'planned', 'in_progress', 'done'], true)) {
            api_error(422, 'Choose a feedback item and valid backlog status.');
        }
        $db->exec('BEGIN IMMEDIATE');
        $update = $db->prepare(
            'UPDATE stakeholder_feedback SET status = :status, updated_at = CURRENT_TIMESTAMP WHERE id = :id'
        );
        $update->execute([':status' => $status, ':id' => $feedbackId]);
        if ($update->rowCount() !== 1) {
            $db->rollBack();
            api_error(404, 'Feedback item not found.');
        }
        api_audit($db, (int) $admin['id'], 'feedback_status_updated', 'stakeholder_feedback', $feedbackId, ['status' => $status]);
        $db->commit();
        api_json(200, ['id' => $feedbackId, 'status' => $status]);
    }

    if ($method === 'POST' && in_array($action, ['booking_decision', 'request_decision', 'payment_refund'], true)) {
        $admin = api_require_admin($db);
        $data = api_request_data();
        if ($action === 'booking_decision') {
            $id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
            $decision = (string) ($data['decision'] ?? '');
            if (!is_int($id) || !in_array($decision, ['approved', 'rejected'], true)) {
                api_error(422, 'Choose a booking and a valid decision.');
            }
            $db->exec('BEGIN IMMEDIATE');
            if ($decision === 'approved') {
                $conflict = $db->prepare(
                    'SELECT 1 FROM bookings requested
                     JOIN bookings existing ON existing.hotel_id = requested.hotel_id
                     WHERE requested.id = :id AND existing.id <> requested.id AND existing.status = "approved"
                       AND existing.check_in < requested.check_out AND existing.check_out > requested.check_in
                     LIMIT 1'
                );
                $conflict->execute([':id' => $id]);
                if ($conflict->fetchColumn()) {
                    $db->rollBack();
                    api_error(409, 'These dates overlap an approved booking. Reject this request or resolve the dates first.');
                }
            }
            $update = $db->prepare(
                'UPDATE bookings SET status = :status, updated_at = CURRENT_TIMESTAMP WHERE id = :id AND status = "pending"'
            );
            $update->execute([':status' => $decision, ':id' => $id]);
            if ($update->rowCount() !== 1) {
                $db->rollBack();
                api_error(409, 'That booking is no longer awaiting a decision.');
            }
            api_audit($db, (int) $admin['id'], 'booking_' . $decision, 'booking', $id);
            $db->commit();
            api_json(200, ['id' => $id, 'status' => $decision]);
        }
        if ($action === 'request_decision') {
            $id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
            $decision = (string) ($data['decision'] ?? '');
            if (!is_int($id) || !in_array($decision, ['approved', 'rejected', 'completed'], true)) {
                api_error(422, 'Choose a request and a valid status.');
            }
            $allowedPrevious = $decision === 'completed' ? 'approved' : 'pending';
            $update = $db->prepare('UPDATE service_requests SET status = :status, updated_at = CURRENT_TIMESTAMP WHERE id = :id AND status = :previous');
            $update->execute([':status' => $decision, ':id' => $id, ':previous' => $allowedPrevious]);
            if ($update->rowCount() !== 1) {
                api_error(409, 'That request can no longer be updated.');
            }
            api_audit($db, (int) $admin['id'], 'service_request_' . $decision, 'service_request', $id);
            api_json(200, ['id' => $id, 'status' => $decision]);
        }
        $paymentId = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT);
        if (!is_int($paymentId)) {
            api_error(422, 'Choose a valid payment.');
        }
        $paymentQuery = $db->prepare('SELECT id, booking_id, payment_intent_id, amount_cents, status FROM payments WHERE id = :id');
        $paymentQuery->execute([':id' => $paymentId]);
        $payment = $paymentQuery->fetch();
        if (!$payment || $payment['status'] !== 'paid' || !$payment['payment_intent_id']) {
            api_error(409, 'Only a completed Stripe payment can be refunded.');
        }
        $refund = api_stripe_request('POST', 'refunds', ['payment_intent' => $payment['payment_intent_id']], 'staywell-refund-' . $paymentId);
        $refundAmount = ($refund['status'] ?? '') === 'succeeded' ? (int) ($refund['amount'] ?? 0) : 0;
        if ($refundAmount >= (int) $payment['amount_cents']) {
            $status = 'refunded';
        } elseif ($refundAmount > 0) {
            $status = 'partially_refunded';
        } else {
            $status = 'refund_pending';
        }
        $db->beginTransaction();
        $db->prepare(
            'UPDATE payments SET status = :status, refunded_cents = MAX(refunded_cents, :refunded), updated_at = CURRENT_TIMESTAMP
             WHERE id = :id AND status = "paid"'
        )->execute([':status' => $status, ':refunded' => $refundAmount, ':id' => $paymentId]);
        if ($refundAmount > 0) {
            $db->prepare('UPDATE bookings SET payment_status = :status, updated_at = CURRENT_TIMESTAMP WHERE id = :id')
                ->execute([':status' => $status, ':id' => (int) $payment['booking_id']]);
        }
        api_audit($db, (int) $admin['id'], 'payment_refund_requested', 'payment', $paymentId, ['provider_status' => $status]);
        $db->commit();
        api_json(200, ['id' => $paymentId, 'status' => $status]);
    }

    api_error(404, 'API endpoint not found.');
} catch (Throwable $error) {
    if (isset($db) && $db instanceof PDO && $db->inTransaction()) {
        $db->rollBack();
    }
    $requestId = bin2hex(random_bytes(8));
    error_log('Staywell API error ' . $requestId . ': ' . $error->getMessage());
    api_json(500, ['error' => 'The request could not be completed.', 'request_id' => $requestId]);
}
