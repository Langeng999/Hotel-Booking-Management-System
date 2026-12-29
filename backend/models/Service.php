<?php

class Service
{
    private PDO $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function all(): array
    {
        $stmt = $this->db->query('
            SELECT service_id, service_name, price, image_path
            FROM service
            ORDER BY service_id ASC
        ');
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function setImage(int $id, string $imagePath): bool
    {
        $stmt = $this->db->prepare('
            UPDATE service
            SET image_path = :image_path
            WHERE service_id = :id
        ');
        return $stmt->execute([
            ':image_path' => $imagePath,
            ':id'         => $id,
        ]);
    }
}