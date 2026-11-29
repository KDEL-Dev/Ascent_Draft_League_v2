<?php

    require_once __DIR__ . '/../../includes/auth.php';

    header('Content-Type: application/json');

    $matchId = filter_input(INPUT_GET, 'match_id', FILTER_VALIDATE_INT);

    if (!$matchId) {
        echo json_encode(['error' => 'Invalid match ID']);
        exit;
    }

    $sql = "SELECT *
            FROM legacy_match_info
            WHERE id = ?";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $matchId);
    $stmt->execute();

    $result = $stmt->get_result();

    $match = $result->fetch_assoc();

    $stmt->close();

    echo json_encode($match);