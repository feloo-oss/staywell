<?php
declare(strict_types=1);

const STAYWELL_SCHEMA_VERSION = 2;

function api_json(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, private');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function api_error(int $status, string $message): never
{
    api_json($status, ['error' => $message]);
}

function api_db(): PDO
{
    static $db = null;
    if ($db instanceof PDO) {
        return $db;
    }

    $path = getenv('STAYWELL_DB_PATH')
        ?: dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'staywell-private' . DIRECTORY_SEPARATOR . 'staywell.sqlite';
    $directory = dirname($path);
    if (!is_dir($directory) && !mkdir($directory, 0700, true) && !is_dir($directory)) {
        throw new RuntimeException('Unable to create the database directory.');
    }

    $db = new PDO('sqlite:' . $path, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $db->exec('PRAGMA foreign_keys = ON');
    $db->exec('PRAGMA busy_timeout = 5000');
    $db->exec('PRAGMA journal_mode = WAL');
    $currentVersion = (int) $db->query('PRAGMA user_version')->fetchColumn();
    if ($currentVersion > STAYWELL_SCHEMA_VERSION) {
        throw new RuntimeException('The database schema is newer than this application.');
    }
    if ($currentVersion < STAYWELL_SCHEMA_VERSION) {
        $db->exec('BEGIN IMMEDIATE');
        try {
            $currentVersion = (int) $db->query('PRAGMA user_version')->fetchColumn();
            if ($currentVersion < STAYWELL_SCHEMA_VERSION) {
                $schemaPath = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'database' . DIRECTORY_SEPARATOR . 'schema.sql';
                $schema = file_get_contents($schemaPath);
                if ($schema === false) {
                    throw new RuntimeException('Database schema could not be read.');
                }
                $db->exec($schema);
                $userColumns = $db->query('PRAGMA table_info(users)')->fetchAll();
                if (!in_array('must_change_password', array_column($userColumns, 'name'), true)) {
                    $db->exec('ALTER TABLE users ADD COLUMN must_change_password INTEGER NOT NULL DEFAULT 0 CHECK (must_change_password IN (0, 1))');
                }
                $db->exec('PRAGMA user_version = ' . STAYWELL_SCHEMA_VERSION);
            }
            $db->commit();
        } catch (Throwable $error) {
            if ($db->inTransaction()) {
                $db->rollBack();
            }
            throw $error;
        }
    }
    return $db;
}

function api_https_enabled(): bool
{
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        return true;
    }
    return getenv('STAYWELL_TRUST_PROXY') === '1'
        && strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';
}

function api_client_ip(): string
{
    $remoteAddress = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    if (getenv('STAYWELL_TRUST_PROXY') !== '1') {
        return $remoteAddress;
    }
    $forwardedAddress = trim(explode(',', (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? ''))[0]);
    return filter_var($forwardedAddress, FILTER_VALIDATE_IP) ? $forwardedAddress : $remoteAddress;
}

function api_start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => api_https_enabled(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();
    if (isset($_SESSION['last_activity']) && time() - (int) $_SESSION['last_activity'] > 1800) {
        $_SESSION = [];
        session_regenerate_id(true);
    }
    $_SESSION['last_activity'] = time();
    if (!isset($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
}

function api_request_data(): array
{
    $stream = fopen('php://input', 'rb');
    if ($stream === false) {
        api_error(400, 'Request body could not be read.');
    }
    $raw = stream_get_contents($stream, 65537);
    fclose($stream);
    if ($raw === false || strlen($raw) > 65536) {
        api_error(413, 'Request body is too large.');
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        api_error(400, 'A JSON request body is required.');
    }
    return $data;
}

function api_require_csrf(): void
{
    $provided = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $expected = $_SESSION['csrf_token'] ?? '';
    if (!is_string($provided) || !is_string($expected) || $expected === '' || !hash_equals($expected, $provided)) {
        api_error(403, 'The request could not be verified. Refresh and try again.');
    }
}

function api_require_admin(PDO $db, bool $allowPasswordChange = false): array
{
    $userId = $_SESSION['user_id'] ?? null;
    if (!is_int($userId)) {
        api_error(401, 'Please sign in as an administrator.');
    }
    $query = $db->prepare('SELECT id, email, role, must_change_password FROM users WHERE id = :id');
    $query->execute([':id' => $userId]);
    $user = $query->fetch();
    if (!$user || $user['role'] !== 'admin') {
        $_SESSION = [];
        session_regenerate_id(true);
        api_error(403, 'Administrator access is required.');
    }
    if (!$allowPasswordChange && (int) $user['must_change_password'] === 1) {
        api_error(403, 'Change your temporary password before using the admin console.');
    }
    return $user;
}

function api_audit(PDO $db, int $actorId, string $action, string $entityType, int $entityId, array $details = []): void
{
    $query = $db->prepare(
        'INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details)
         VALUES (:actor_id, :action, :entity_type, :entity_id, :details)'
    );
    $query->execute([
        ':actor_id' => $actorId,
        ':action' => $action,
        ':entity_type' => $entityType,
        ':entity_id' => $entityId,
        ':details' => json_encode($details, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE),
    ]);
}

function api_rate_limit_login(PDO $db): void
{
    $ip = api_client_ip();
    $addressHash = hash('sha256', $ip);
    $now = time();
    $db->prepare('DELETE FROM login_attempts WHERE attempted_at < :cutoff')
        ->execute([':cutoff' => $now - 900]);
    $count = $db->prepare('SELECT COUNT(*) FROM login_attempts WHERE address_hash = :hash AND attempted_at >= :cutoff');
    $count->execute([':hash' => $addressHash, ':cutoff' => $now - 900]);
    if ((int) $count->fetchColumn() >= 10) {
        api_error(429, 'Too many sign-in attempts. Try again in 15 minutes.');
    }
    $db->prepare('INSERT INTO login_attempts (address_hash, attempted_at) VALUES (:hash, :time)')
        ->execute([':hash' => $addressHash, ':time' => $now]);
}

function api_rate_limit(PDO $db, string $bucket, int $limit, int $windowSeconds): void
{
    $ip = api_client_ip();
    $addressHash = hash('sha256', $ip);
    $now = time();
    $db->prepare('DELETE FROM api_rate_limits WHERE attempted_at < :cutoff')
        ->execute([':cutoff' => $now - $windowSeconds]);
    $count = $db->prepare(
        'SELECT COUNT(*) FROM api_rate_limits
         WHERE bucket = :bucket AND address_hash = :hash AND attempted_at >= :cutoff'
    );
    $count->execute([':bucket' => $bucket, ':hash' => $addressHash, ':cutoff' => $now - $windowSeconds]);
    if ((int) $count->fetchColumn() >= $limit) {
        api_error(429, 'Too many requests. Wait a little and try again.');
    }
    $db->prepare(
        'INSERT INTO api_rate_limits (bucket, address_hash, attempted_at) VALUES (:bucket, :hash, :time)'
    )->execute([':bucket' => $bucket, ':hash' => $addressHash, ':time' => $now]);
}

function api_stripe_request(string $method, string $endpoint, array $formData = [], ?string $idempotencyKey = null): array
{
    $secret = getenv('STRIPE_SECRET_KEY');
    if (!is_string($secret) || !str_starts_with($secret, 'sk_')) {
        api_error(503, 'Online payments are not configured. Contact the property.');
    }
    if (!function_exists('curl_init')) {
        api_error(503, 'The server payment transport is unavailable.');
    }

    $curl = curl_init('https://api.stripe.com/v1/' . ltrim($endpoint, '/'));
    if ($curl === false) {
        throw new RuntimeException('Unable to initialize the payment transport.');
    }
    $headers = ['Authorization: Bearer ' . $secret];
    if ($idempotencyKey !== null) {
        $headers[] = 'Idempotency-Key: ' . $idempotencyKey;
    }
    $curlOptions = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ];
    if ($method !== 'GET') {
        $curlOptions[CURLOPT_POSTFIELDS] = http_build_query($formData);
    }
    curl_setopt_array($curl, $curlOptions);
    $response = curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    $curlError = curl_error($curl);

    if (!is_string($response)) {
        error_log('Stripe transport error: ' . $curlError);
        api_error(502, 'The payment provider could not be reached. Please try again.');
    }
    $decoded = json_decode($response, true);
    if ($status < 200 || $status >= 300 || !is_array($decoded)) {
        error_log('Stripe API returned HTTP ' . $status . ': ' . substr($response, 0, 1000));
        api_error(502, 'The payment provider could not complete this request.');
    }
    return $decoded;
}
