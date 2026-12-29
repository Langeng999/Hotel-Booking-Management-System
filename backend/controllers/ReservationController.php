<?php

require_once __DIR__ . '/../models/Reservation.php';

class ReservationController
{
    private Reservation $reservation;

    public function __construct(PDO $db)
    {
        $this->reservation = new Reservation($db);
    }

    public function index(): void
    {
        $status = isset($_GET['status']) ? trim((string) $_GET['status']) : null;
        $rows = $this->reservation->all($status);
        Response::json(['success' => true, 'data' => $rows]);
    }

    public function store(): void
    {
        $input = json_decode(file_get_contents('php://input') ?: '', true);
        if (!is_array($input)) {
            Response::error('Invalid JSON payload', 400);
        }

        foreach (['guest_id', 'check_in', 'check_out', 'room_ids'] as $field) {
            if (empty($input[$field])) {
                Response::error("Missing required field: $field", 422);
            }
        }

        try {
            $created = $this->reservation->create($input);
            Response::json(['success' => true, 'data' => $created], 201);
        } catch (InvalidArgumentException $e) {
            Response::error($e->getMessage(), 422);
        } catch (RuntimeException $e) {
            Response::error($e->getMessage(), 409);
        } catch (Throwable $e) {
            Response::error('Failed to create reservation', 500);
        }
    }

    public function updateStatus(int $id): void
    {
        $input = json_decode(file_get_contents('php://input') ?: '', true);
        $status = is_array($input) ? (string) ($input['status'] ?? '') : '';

        try {
            $updated = $this->reservation->updateStatus($id, $status);
            if (!$updated) {
                Response::error('Reservation not found', 404);
            }
            Response::json(['success' => true, 'data' => $updated]);
        } catch (InvalidArgumentException $e) {
            Response::error($e->getMessage(), 422);
        } catch (Throwable $e) {
            Response::error('Failed to update reservation status', 500);
        }
    }
}