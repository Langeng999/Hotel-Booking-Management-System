<?php

class Reservation
{
    public function __construct(private PDO $db) {}

    // 1. List bookings, each with its guest and rooms
    public function all(?string $status = null): array
    {
        $sql = "SELECT r.*, g.full_name, g.phone,
                  (SELECT COALESCE(SUM(amount), 0) FROM payment p
                    WHERE p.reservation_id = r.reservation_id AND p.status = 'PAID') AS paid
                FROM reservation r
                JOIN guest g ON g.guest_id = r.guest_id";
        $params = [];

        if ($status) {
            $sql .= ' WHERE r.status = ?';
            $params[] = strtoupper($status);
        }

        $reservations = $this->run($sql . ' ORDER BY r.created_at DESC', $params)->fetchAll();

        foreach ($reservations as &$reservation) {
            $reservation['rooms'] = $this->roomsOf($reservation['reservation_id']);
        }

        return $reservations;
    }

    // 2. Create a booking
    public function create(array $data): array
    {
        $roomIds = array_unique(array_map('intval', $data['room_ids']));
        $checkIn = $data['check_in'];
        $checkOut = $data['check_out'];

        if ($checkOut <= $checkIn) {
            throw new InvalidArgumentException('Check-out date must be after check-in date.');
        }

        // A transaction saves everything, or nothing if one step fails
        $this->db->beginTransaction();

        try {
            foreach ($roomIds as $roomId) {
                if ($this->isBooked($roomId, $checkIn, $checkOut)) {
                    throw new RuntimeException('A selected room is already booked for those dates.');
                }
            }

            $reservation = $this->run(
                'INSERT INTO reservation (booking_code, guest_id, check_in, check_out, status, total_amount)
                 VALUES (?, ?, ?, ?, ?, ?) RETURNING *',
                [
                    $data['booking_code'] ?? 'RES-' . strtoupper(bin2hex(random_bytes(3))),
                    (int) $data['guest_id'],
                    $checkIn,
                    $checkOut,
                    strtoupper($data['status'] ?? 'CONFIRMED'),
                    (float) ($data['total_amount'] ?? 0),
                ]
            )->fetch();

            foreach ($roomIds as $roomId) {
                $this->run(
                    'INSERT INTO reservation_room (reservation_id, room_id, nightly_rate) VALUES (?, ?, ?)',
                    [$reservation['reservation_id'], $roomId, (float) ($data['nightly_rate'] ?? 0)]
                );
            }

            $this->db->commit();
            $reservation['rooms'] = $this->roomsOf($reservation['reservation_id']);
            return $reservation;
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    // 3. Confirm, check in, check out or cancel
        // 3. Confirm, check in, check out or cancel
    public function updateStatus(int $id, string $status): ?array
    {
        $status = strtoupper($status);

        if (!in_array($status, ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'], true)) {
            throw new InvalidArgumentException('Invalid reservation status.');
        }

        // Save the new booking status
        $row = $this->run(
            'UPDATE reservation SET status = ? WHERE reservation_id = ? RETURNING *',
            [$status, $id]
        )->fetch();

        // Then update its rooms
        $roomStatus = ['CHECKED_IN' => 'OCCUPIED', 'CHECKED_OUT' => 'CLEANING'][$status] ?? null;

        if ($row && $roomStatus) {
            $this->run(
                'UPDATE room SET status = ? WHERE room_id IN
                    (SELECT room_id FROM reservation_room WHERE reservation_id = ?)',
                [$roomStatus, $id]
            );
        }

        return $row ?: null;
    }

    // ----- Helpers -----

    private function run(string $sql, array $params = []): PDOStatement
    {
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt;
    }

    private function roomsOf(int $reservationId): array
    {
        return $this->run(
            'SELECT rm.room_id, rm.room_number, rm.image_path, rr.nightly_rate AS rate
             FROM reservation_room rr
             JOIN room rm ON rm.room_id = rr.room_id
             WHERE rr.reservation_id = ?',
            [$reservationId]
        )->fetchAll();
    }

    // Is the room already taken between these dates?
    private function isBooked(int $roomId, string $checkIn, string $checkOut): bool
    {
        return (bool) $this->run(
            "SELECT 1 FROM reservation_room rr
             JOIN reservation r ON r.reservation_id = rr.reservation_id
             WHERE rr.room_id = ?
               AND r.status NOT IN ('CANCELLED', 'CHECKED_OUT')
               AND r.check_in < ? AND r.check_out > ?",
            [$roomId, $checkOut, $checkIn]
        )->fetchColumn();
    }
}