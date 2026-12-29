<?php

require_once __DIR__ . '/../models/Service.php';

class ServiceController
{
    private Service $service;

    public function __construct(PDO $db)
    {
        $this->service = new Service($db);
    }

    public function index(): void
    {
        Response::json([
            'success' => true,
            'data'    => $this->service->all(),
        ]);
    }

    public function uploadImage(int $id): void
    {
        $file = $_FILES['image'] ?? null;
        if (!is_array($file)) {
            Response::error('No image field received', 400);
        }

        $err = (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE);
        if ($err !== UPLOAD_ERR_OK) {
            Response::error("Upload failed (error code $err)", 400);
        }

        $tmpName = (string) ($file['tmp_name'] ?? '');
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
        $name = "service-$id-" . time() . "-$suffix.$ext";
        $dest = "$dir/$name";

        if (!move_uploaded_file($tmpName, $dest)) {
            Response::error('Could not save the image', 500);
        }

        $imagePath = "uploads/$name";
        $this->service->setImage($id, $imagePath);

        Response::json([
            'success'    => true,
            'image_path' => $imagePath,
        ]);
    }
}