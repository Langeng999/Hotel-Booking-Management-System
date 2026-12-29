<?php

require_once __DIR__ . '/../core/Response.php';
require_once __DIR__ . '/../models/Room.php';

class RoomController
{
    private const ALLOWED_STATUSES = [
        'AVAILABLE',
        'OCCUPIED',
        'CLEANING',
        'MAINTENANCE',
    ];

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
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $status = strtoupper(trim((string) ($input['Status'] ?? '')));

        if (!in_array($status, self::ALLOWED_STATUSES, true)) {
            Response::error('Invalid status', 422);
        }

        $this->room->updateStatus($id, $status);
        Response::json(['success' => true]);
    }

    public function store(): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $number = trim((string) ($input['RoomNumber'] ?? ''));
        $typeId = (int) ($input['RoomTypeID'] ?? 0);

        if ($number === '' || !in_array($typeId, [1, 2], true)) {
            Response::error('Room number and a valid room type are required', 422);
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
    $contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    $postMaxBytes = $this->iniBytes('post_max_size');
    if ($contentLength > 0 && $postMaxBytes > 0 && $contentLength > $postMaxBytes && empty($_FILES)) {
        Response::error('Upload exceeds PHP post_max_size limit', 413);
    }

    $file = $_FILES['image'] ?? null;
    if (!is_array($file)) {
        Response::error('No image field received (expected multipart field "image")', 400);
    }

    $err = (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE);
    if ($err !== UPLOAD_ERR_OK) {
        $messages = [
            UPLOAD_ERR_INI_SIZE   => 'Image exceeds PHP upload_max_filesize limit',
            UPLOAD_ERR_FORM_SIZE  => 'Image exceeds form MAX_FILE_SIZE limit',
            UPLOAD_ERR_PARTIAL    => 'Image upload was only partially completed',
            UPLOAD_ERR_NO_FILE    => 'No image file was selected',
            UPLOAD_ERR_NO_TMP_DIR => 'Server missing temporary upload folder',
            UPLOAD_ERR_CANT_WRITE => 'Server failed to write temporary upload file',
            UPLOAD_ERR_EXTENSION  => 'A PHP extension blocked the upload',
        ];
        Response::error($messages[$err] ?? "Upload failed (error code $err)", 400);
    }

    $tmpName = (string) ($file['tmp_name'] ?? '');
    if ($tmpName === '' || !is_uploaded_file($tmpName)) {
        Response::error('Invalid uploaded temporary file', 400);
    }

    $info = @getimagesize($tmpName);
    $mime = is_array($info) ? ($info['mime'] ?? '') : '';
    $ext = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
    ][$mime] ?? null;

    if (!$ext) {
        Response::error('Only JPG, PNG or WEBP images are allowed', 422);
    }

    $dir = __DIR__ . '/../public/uploads';
    if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
        Response::error('Could not prepare upload directory', 500);
    }

    $suffix = bin2hex(random_bytes(4));
    $name = "room-$id-" . time() . "-$suffix.$ext";
    $dest = "$dir/$name";

    if (!move_uploaded_file($tmpName, $dest)) {
        $lastErr = error_get_last()['message'] ?? 'unknown error';
        Response::error("Could not save the image: $lastErr", 500);
    }

    $imagePath = "uploads/$name";
    $this->room->setImage($id, $imagePath);

    Response::json(['success' => true, 'image_path' => $imagePath]);
}

private function iniBytes(string $key): int
{
    $val = trim((string) ini_get($key));
    if ($val === '') {
        return 0;
    }
    $num = (float) $val;
    $unit = strtolower(substr($val, -1));
    return (int) match ($unit) {
        'g' => $num * 1024 * 1024 * 1024,
        'm' => $num * 1024 * 1024,
        'k' => $num * 1024,
        default => $num,
    };
}

    public function update(int $id): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $number = trim((string) ($input['RoomNumber'] ?? ''));
        $typeId = (int) ($input['RoomTypeID'] ?? 0);

        if ($number === '' || $typeId < 1) {
            Response::error('Room number and type are required', 422);
        }

        try {
            $updated = $this->room->update($id, $number, $typeId);
            if ($updated === false) {
                Response::error('Room not found', 404);
            }

            if (array_key_exists('Status', $input)) {
                $status = strtoupper(trim((string) $input['Status']));
                if (!in_array($status, self::ALLOWED_STATUSES, true)) {
                    Response::error('Invalid status', 422);
                }
                $this->room->updateStatus($id, $status);
            }
        } catch (PDOException $e) {
            if ($e->getCode() === '23505') {
                Response::error('Could not update. Is the room number already used?', 409);
            }
            throw $e;
        }

        Response::json(['success' => true]);
    }

    public function destroy(int $id): void
    {
        try {
            $deleted = $this->room->delete($id);
        } catch (PDOException $e) {
            if ($e->getCode() === '23503') {
                Response::error('This room has bookings, so it cannot be deleted', 409);
            }
            throw $e;
        }

        if ($deleted === false) {
            Response::error('Room not found', 404);
        }

        Response::json(['success' => true]);
    }
}