<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../core/Response.php';

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
$base = '/Hotel-Booking-Management-System/backend/public';
$route = rtrim(str_replace($base, '', $path), '/') ?: '/';

if ($route === '/' || $route === '/api/health') {
    Response::json([
        'success' => true,
        'message' => 'Lotus Pavilion API is running',
        'route' => $route,
        'method' => $method,
    ]);
}

Response::error('Endpoint not found: ' . $route, 404);