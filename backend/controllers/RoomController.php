<?php

require_once __DIR__ . '/../models/Room.php';

class RoomController
{
    private Room $room;

    public function __construct(PDO $pdo)
    {
        $this->room = new Room($pdo);
    }

    public function index(): void
    {
        Response::json($this->room->all());
    }

    public function updateStatus(int $id): void
    {
        $input = json_decode(file_get_contents('php://input'), true);
        $status = strtoupper($input['Status'] ?? '');

        if (!in_array($status, ['AVAILABLE', 'OCCUPIED', 'CLEANING', 'MAINTENANCE'], true)) {
            Response::error('Invalid status');
        }

        $this->room->updateStatus($id, $status);
        Response::json(['success' => true]);
    }
}