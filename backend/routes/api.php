<?php
require_once __DIR__ . '/../controllers/ReservationController.php';
require_once __DIR__ . '/../controllers/RoomController.php';
require_once __DIR__ . '/../controllers/ServiceController.php';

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

if (preg_match('#^/rooms/(\d+)$#', $route, $m)) {
    if ($method === 'PUT') $rooms->update((int) $m[1]);
    if ($method === 'DELETE') $rooms->destroy((int) $m[1]);
}


$reservationController = new ReservationController($pdo);

if ($route === '/reservations' && $method === 'GET') {
    $reservationController->index();
    exit;
}

if ($route === '/reservations' && $method === 'POST') {
    $reservationController->store();
    exit;
}

if (preg_match('#^/reservations/(\d+)/status$#', $route, $m) && $method === 'PATCH') {
    $reservationController->updateStatus((int) $m[1]);
    exit;
}



$serviceController = new ServiceController($pdo);

if ($route === '/services' && $method === 'GET') {
    $serviceController->index();
    exit;
}

if (preg_match('#^/services/(\d+)/image$#', $route, $m) && $method === 'POST') {
    $serviceController->uploadImage((int) $m[1]);
    exit;
}
Response::error('Endpoint not found: ' . $route, 404);