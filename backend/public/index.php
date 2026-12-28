<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../core/response.php';

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
$base = '/Hotel-Booking-Management-System/backend/public';
$route = rtrim(str_replace($base, '', $path), '/') ?: '/';

$file = __DIR__ . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (PHP_SAPI === 'cli-server' && is_file($file) && str_contains($file, '/uploads/')) {
    return false;
}

require __DIR__ . '/../routes/api.php'; 