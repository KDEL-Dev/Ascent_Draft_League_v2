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

$matchId = filter_var(
    $data['match_id'] ?? null,
    FILTER_VALIDATE_INT
);

if (!$matchId) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid match ID']);
    exit;
}


// ======================================
// DELETE MATCH
// ======================================

try {

    $conn->begin_transaction();

    // Delete associated Pokémon statistics first

    $statsSql = "
        DELETE FROM legacy_match_stats
        WHERE matchup_id = ?
    ";

    $statsStmt = $conn->prepare($statsSql);
    $statsStmt->bind_param("i", $matchId);
    $statsStmt->execute();
    $statsStmt->close();


    // Delete the match itself

    $matchSql ="DELETE FROM legacy_match_info
                WHERE id = ?
    ";

    $matchStmt = $conn->prepare($matchSql);
    $matchStmt->bind_param("i", $matchId);
    $matchStmt->execute();

    $deletedMatch = $matchStmt->affected_rows;

    $matchStmt->close();

    if ($deletedMatch !== 1) {
        throw new Exception('Match not found');
    }


    // Commit both deletions

    $conn->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Match deleted successfully'

    ]);

} catch (Throwable $error) {

    $conn->rollback();

    error_log($error->getMessage());

    http_response_code(500);

    echo json_encode([
        'error' => 'Unable to delete match'
    ]);

}
