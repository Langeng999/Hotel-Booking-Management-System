<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../core/response.php';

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

if ($route === '/rooms' && $method === 'GET') {
    $rooms = $pdo->query(
        'SELECT r.room_id, r.room_number, r.status,
                t.type_name, t.price_per_night, t.capacity
         FROM room r
         JOIN room_type t ON t.room_type_id = r.room_type_id
         ORDER BY r.room_number'
    )->fetchAll();

    Response::json($rooms);
}

if ($method === 'PATCH' && preg_match('#^/rooms/(\d+)/status$#', $route, $m)) {
    $input = json_decode(file_get_contents('php://input'), true);
    $status = strtoupper($input['Status'] ?? '');

    if (!in_array($status, ['AVAILABLE', 'OCCUPIED', 'CLEANING', 'MAINTENANCE'], true)) {
        Response::error('Invalid status');
    }

    $stmt = $pdo->prepare('UPDATE room SET status = ? WHERE room_id = ?');
    $stmt->execute([$status, $m[1]]);
    Response::json(['success' => true]);
}

require_once __DIR__ . '/../controllers/RoomController.php';
$rooms = new RoomController($pdo);

if ($route === '/rooms' && $method === 'GET') {
    $rooms->index();
}

if ($method === 'PATCH' && preg_match('#^/rooms/(\d+)/status$#', $route, $m)) {
    $rooms->updateStatus((int) $m[1]);
}

Response::error('Endpoint not found: ' . $route, 404);