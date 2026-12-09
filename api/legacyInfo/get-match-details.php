
<?php

require_once __DIR__ . '/../../includes/auth.php';

header('Content-Type: application/json');

$matchId = filter_input(INPUT_GET, 'match_id', FILTER_VALIDATE_INT);

if (!$matchId) {
    echo json_encode(['error' => 'Invalid match ID']);
    exit;
}


// ======================================
// RETRIEVE MATCH INFORMATION
// ======================================

$sql = "SELECT
        lmi.*,
        lu1.team_name AS player1_name,
        lu2.team_name AS player2_name,
        winner.team_name AS result_name
        FROM legacy_match_info lmi
        JOIN legacy_users lu1
            ON lu1.id = lmi.player1
        JOIN legacy_users lu2
            ON lu2.id = lmi.player2
        JOIN legacy_users winner
                ON winner.id = lmi.result
        WHERE lmi.id = ?
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $matchId);
$stmt->execute();

$match = $stmt->get_result()->fetch_assoc();

$stmt->close();

if (!$match) {
    echo json_encode(['error' => 'Match not found']);
    exit;
}


// ======================================
// RETRIEVE MATCH POKEMON STATISTICS
// ======================================


$statsSql = "SELECT
                lms.id AS id,
                lms.player_id,
                lu.team_name,

                sp.id AS pokemon_id,
                sp.name AS pokemon_name,
                sp.form AS pokemon_form,
                sp.type1,
                sp.type2,

                lms.kills,
                lms.deaths

            FROM legacy_match_stats lms

            JOIN legacy_users lu
                ON lu.id = lms.player_id

            JOIN showdown_pokemon sp
                ON sp.id = lms.showdown_pokemon_id

            WHERE lms.matchup_id = ?

            ORDER BY lms.player_id, sp.name
";

$statsStmt = $conn->prepare($statsSql);
$statsStmt->bind_param("i", $matchId);
$statsStmt->execute();

$match['stats'] = $statsStmt
    ->get_result()
    ->fetch_all(MYSQLI_ASSOC);

$statsStmt->close();



// ======================================
// RETURN JSON
// ======================================

echo json_encode($match);
