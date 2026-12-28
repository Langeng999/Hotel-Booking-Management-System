<?php

require_once __DIR__ . '/../controllers/RoomController.php';

if ($route === '/' || $route === '/api/health') {
    Response::json(['success' => true, 'message' => 'Lotus Pavilion API is running']);
}

$rooms = new RoomController($pdo);

if ($route === '/rooms' && $method === 'GET') {
    $rooms->index();
}

if ($route === '/rooms' && $method === 'POST') {
    $rooms->store();
}

if ($method === 'PATCH' && preg_match('#^/rooms/(\d+)/status$#', $route, $m)) {
    $rooms->updateStatus((int) $m[1]);
}

if ($method === 'POST' && preg_match('#^/rooms/(\d+)/image$#', $route, $m)) {
    $rooms->uploadImage((int) $m[1]);
}

Response::error('Endpoint not found: ' . $route, 404);