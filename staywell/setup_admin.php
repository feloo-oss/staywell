<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/api/bootstrap.php';

$configuredEmail = getenv('STAYWELL_ADMIN_EMAIL');
$email = strtolower(trim(is_string($configuredEmail) ? $configuredEmail : ''));
$password = (string) getenv('STAYWELL_ADMIN_PASSWORD');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
    fwrite(STDERR, "Set STAYWELL_ADMIN_EMAIL and a temporary STAYWELL_ADMIN_PASSWORD of at least 8 characters, then run this script from the CLI. You must change it at first sign-in.\n");
    exit(1);
}

try {
    $db = api_db();
    $insert = $db->prepare(
        'INSERT INTO users (email, password_hash, role, must_change_password)
         VALUES (:email, :password_hash, "admin", 1)'
    );
    $insert->execute([
        ':email' => $email,
        ':password_hash' => password_hash($password, PASSWORD_DEFAULT),
    ]);
    fwrite(STDOUT, "Administrator account created for {$email}. The temporary password must be changed at first sign-in.\n");
} catch (PDOException $error) {
    if ((string) $error->getCode() === '23000') {
        fwrite(STDERR, "An account already exists for that email. Use a reviewed password-rotation procedure instead of rerunning setup.\n");
        exit(1);
    }
    error_log('Staywell admin setup failed: ' . $error->getMessage());
    fwrite(STDERR, "Admin setup failed. Check the PHP error log.\n");
    exit(1);
}
