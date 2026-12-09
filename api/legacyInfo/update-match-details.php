<?php

require_once __DIR__ . '/../../includes/auth.php';

header('Content-Type: application/json');

// ======================================
// CHECK REQUEST METHOD
// ======================================

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Invalid request method']);
    exit;
}


// ======================================
// RETRIEVE JSON DATA
// ======================================

$data = json_decode(file_get_contents('php://input'), true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid request data']);
    exit;
}

$matchId = filter_var(
    $data['match_id'] ?? null,
    FILTER_VALIDATE_INT
);

$stats = $data['stats'] ?? null;

if (!$matchId || !is_array($stats) || empty($stats)) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing match ID or statistics']);
    exit;
}


// ======================================
// VALIDATE STATISTICS
// ======================================

foreach ($stats as $stat) {

    $statId = filter_var(
        $stat['stat_id'] ?? null,
        FILTER_VALIDATE_INT
    );

    $kills = filter_var(
        $stat['kills'] ?? null,
        FILTER_VALIDATE_INT
    );

    $deaths = filter_var(
        $stat['deaths'] ?? null,
        FILTER_VALIDATE_INT
    );

    if (
        !$statId ||
        $kills === false ||
        $deaths === false ||
        $kills < 0 ||
        $deaths < 0
    ) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid statistic values']);
        exit;
    }
}


// ======================================
// VERIFY MATCH EXISTS
// ======================================

$checkMatchSql = "
    SELECT id
    FROM legacy_match_info
    WHERE id = ?
";

$checkMatchStmt = $conn->prepare($checkMatchSql);
$checkMatchStmt->bind_param("i", $matchId);
$checkMatchStmt->execute();

$matchExists = $checkMatchStmt->get_result()->num_rows > 0;

$checkMatchStmt->close();

if (!$matchExists) {
    http_response_code(404);
    echo json_encode(['error' => 'Match not found']);
    exit;
}


// ======================================
// UPDATE MATCH STATISTICS
// ======================================

try {

    $conn->begin_transaction();

    $updateSql = "
        UPDATE legacy_match_stats

        SET
            kills = ?,
            deaths = ?

        WHERE
            id = ?
            AND matchup_id = ?
    ";

    $updateStmt = $conn->prepare($updateSql);

    foreach ($stats as $stat) {

        $statId = (int)$stat['stat_id'];
        $kills = (int)$stat['kills'];
        $deaths = (int)$stat['deaths'];

        $updateStmt->bind_param(
            "iiii",
            $kills,
            $deaths,
            $statId,
            $matchId
        );

        $updateStmt->execute();

        if ($updateStmt->affected_rows === 0) {

            // Zero affected rows can mean the values were unchanged.
            // Verify that the record actually belongs to this match.

            $verifySql = "
                SELECT id
                FROM legacy_match_stats
                WHERE id = ?
                AND matchup_id = ?
            ";

            $verifyStmt = $conn->prepare($verifySql);

            $verifyStmt->bind_param(
                "ii",
                $statId,
                $matchId
            );

            $verifyStmt->execute();

            $recordExists = $verifyStmt->get_result()->num_rows > 0;

            $verifyStmt->close();

            if (!$recordExists) {
                throw new Exception('Invalid statistic record');
            }
        }

    }

    $updateStmt->close();

    $conn->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Match statistics updated successfully'
    ]);

} catch (Throwable $error) {

    $conn->rollback();

    error_log($error->getMessage());

    http_response_code(500);

    echo json_encode([
        'error' => 'Unable to update match statistics'
    ]);

}
