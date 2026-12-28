<?php

class Room
{
    public function __construct(private PDO $pdo) {}

    public function all(): array
    {
        return $this->pdo->query(
            'SELECT r.room_id, r.room_number, r.status,
                    t.type_name, t.price_per_night, t.capacity
             FROM room r
             JOIN room_type t ON t.room_type_id = r.room_type_id
             ORDER BY r.room_number'
        )->fetchAll();
    }

    public function updateStatus(int $id, string $status): void
    {
        $this->pdo->prepare('UPDATE room SET status = ? WHERE room_id = ?')
            ->execute([$status, $id]);
    }
    
    public function create(string $number, int $typeId): int
{
    $stmt = $this->pdo->prepare(
        'INSERT INTO room (room_number, room_type_id) VALUES (?, ?) RETURNING room_id'
    );
    $stmt->execute([$number, $typeId]);
    return (int) $stmt->fetchColumn();
} 

public function setImage(int $id, string $path): void
{
    $this->pdo->prepare('UPDATE room SET image_path = ? WHERE room_id = ?')
        ->execute([$path, $id]);
}
}