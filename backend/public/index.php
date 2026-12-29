<?php

$rawPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?? '/';
$normalizedPath = str_replace('\\', '/', $rawPath);

if (preg_match('#/uploads/([A-Za-z0-9._-]+)$#', $normalizedPath, $m)) {
    $uploadsDir = realpath(__DIR__ . '/uploads');
    $filePath = $uploadsDir ? realpath($uploadsDir . DIRECTORY_SEPARATOR . $m[1]) : false;
    $ext = strtolower(pathinfo($m[1], PATHINFO_EXTENSION));
    $mimes = ['jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp'];

    if ($uploadsDir && $filePath && isset($mimes[$ext]) && str_starts_with($filePath, $uploadsDir . DIRECTORY_SEPARATOR) && is_file($filePath)) {
        header('Content-Type: ' . $mimes[$ext]);
        header('Content-Length: ' . filesize($filePath));
        readfile($filePath);
        exit;
    }
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../core/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
$base = '/Hotel-Booking-Management-System/backend/public';
$route = rtrim(str_replace($base, '', $path), '/') ?: '/';

require __DIR__ . '/../routes/api.php';