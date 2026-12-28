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

    public function store(): void
    {
        $input = json_decode(file_get_contents('php://input'), true);
        $number = trim($input['RoomNumber'] ?? '');
        $typeId = (int) ($input['RoomTypeID'] ?? 0);

        if ($number === '' || !in_array($typeId, [1, 2], true)) {
            Response::error('Room number and a valid room type are required');
        }

        try {
            $id = $this->room->create($number, $typeId);
        } catch (PDOException $e) {
            if ($e->getCode() === '23505') {
                Response::error('That room number already exists', 409);
            }
            throw $e;
        }

        Response::json(['success' => true, 'room_id' => $id], 201);
    }

    public function uploadImage(int $id): void
    {
        $file = $_FILES['image'] ?? null;
        if (!$file || $file['error'] !== UPLOAD_ERR_OK) {
            Response::error('Upload failed. Use an image under 2 MB');
        }

        $info = getimagesize($file['tmp_name']);
        $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$info['mime'] ?? ''] ?? null;
        if (!$ext) {
            Response::error('Only JPG, PNG or WEBP images are allowed');
        }

        $dir = __DIR__ . '/../public/uploads';
        if (!is_dir($dir)) {
            mkdir($dir);
        }

        $name = "room-$id-" . time() . ".$ext";
        if (!move_uploaded_file($file['tmp_name'], "$dir/$name")) {
            Response::error('Could not save the image', 500);
        }

        $this->room->setImage($id, "uploads/$name");
        Response::json(['success' => true]);
    }
}