
<?php

error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once __DIR__ . '/../includes/auth.php';

header('Content-Type: application/json');

function respond(int $status, array $data): void
{
    http_response_code($status);
    echo json_encode($data);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['success' => false, 'message' => 'Invalid request method.']);
}

// Decode submitted JSON
$data = json_decode(file_get_contents('php://input'), true);

if (!is_array($data)) {
    respond(400, ['success' => false, 'message' => 'Invalid submission data.']);
}

// Retrieve match information
$seasonId = filter_var($data['seasonId'] ?? null, FILTER_VALIDATE_INT);
$player1Id = filter_var($data['player1']['id'] ?? null, FILTER_VALIDATE_INT);
$player2Id = filter_var($data['player2']['id'] ?? null, FILTER_VALIDATE_INT);
$resultId = filter_var($data['result'] ?? null, FILTER_VALIDATE_INT);

// $replay = trim($data['replay'] ?? '');
$replayInput = $data['replay'] ?? '';

if (!is_string($replayInput)) {
    respond(400, [
        'success' => false,
        'message' => 'Invalid replay URL.'
    ]);
}

$replay = trim($replayInput);

$roster1 = $data['roster1'] ?? null;
$roster2 = $data['roster2'] ?? null;

// Basic validation
if (
    !$seasonId || $seasonId < 1 ||
    !$player1Id || $player1Id < 1 ||
    !$player2Id || $player2Id < 1 ||
    !$resultId || $resultId < 1
) {
    respond(400, ['success' => false, 'message' => 'Invalid season, player or winner.']);
}

if ($player1Id === $player2Id) {
    respond(400, ['success' => false, 'message' => 'Players must be different.']);
}

if ($resultId !== $player1Id && $resultId !== $player2Id) {
    respond(400, ['success' => false, 'message' => 'Winner must be one of the selected players.']);
}

if (
    !is_array($roster1) || !is_array($roster2) ||
    count($roster1) === 0 || count($roster2) === 0
) {
    respond(400, ['success' => false, 'message' => 'Both players need Pokémon.']);
}

if (strlen($replay) > 255) {
    respond(400, ['success' => false, 'message' => 'Replay URL is too long.']);
}

if ($replay !== '' && !filter_var($replay, FILTER_VALIDATE_URL)) {
    respond(400, ['success' => false, 'message' => 'Invalid replay URL.']);
}

try {

    // Validate legacy season
    $stmt = $conn->prepare("
        SELECT id
        FROM seasons
        WHERE id = ? AND legacy = 1
        LIMIT 1
    ");

    $stmt->bind_param("i", $seasonId);
    $stmt->execute();

    if (!$stmt->get_result()->fetch_assoc()) {
        $stmt->close();
        respond(400, ['success' => false, 'message' => 'Legacy season not found.']);
    }

    $stmt->close();

    // Validate both legacy players
    $stmt = $conn->prepare("
        SELECT id
        FROM legacy_users
        WHERE id IN (?, ?)
    ");

    $stmt->bind_param("ii", $player1Id, $player2Id);
    $stmt->execute();

    if ($stmt->get_result()->num_rows !== 2) {
        $stmt->close();
        respond(400, ['success' => false, 'message' => 'One or both players were not found.']);
    }

    $stmt->close();

    // Validate and prepare all Pokémon statistics
    $allStats = [];

    foreach ([
        [$player1Id, $roster1],
        [$player2Id, $roster2]
    ] as [$playerId, $roster]) {

        $seenPokemon = [];

        foreach ($roster as $pokemon) {

            if (!is_array($pokemon)) {
                respond(400, ['success' => false, 'message' => 'Invalid Pokémon data.']);
            }

            $pokemonId = filter_var($pokemon['id'] ?? null, FILTER_VALIDATE_INT);
            $kills = filter_var($pokemon['kills'] ?? null, FILTER_VALIDATE_INT);
            $deaths = filter_var($pokemon['deaths'] ?? null, FILTER_VALIDATE_INT);

            if (
                $pokemonId === false || $pokemonId < 1 ||
                $kills === false || $kills < 0 ||
                $deaths === false || $deaths < 0
            ) {
                respond(400, ['success' => false, 'message' => 'Invalid Pokémon statistics.']);
            }

            if (isset($seenPokemon[$pokemonId])) {
                respond(400, ['success' => false, 'message' => 'Duplicate Pokémon in a roster.']);
            }

            $seenPokemon[$pokemonId] = true;

            $allStats[] = [
                'playerId' => $playerId,
                'pokemonId' => $pokemonId,
                'kills' => $kills,
                'deaths' => $deaths
            ];
        }
    }

    // Start transaction
    $conn->begin_transaction();

    // 1. Insert match information
    $replayValue = $replay === '' ? null : $replay;

    $stmt = $conn->prepare("
        INSERT INTO legacy_match_info
            (season_id, player1, player2, result, match_replay)
        VALUES (?, ?, ?, ?, ?)
    ");

    $stmt->bind_param(
        "iiiis",
        $seasonId,
        $player1Id,
        $player2Id,
        $resultId,
        $replayValue
    );

    $stmt->execute();

    // Retrieve newly created match ID
    $matchId = $conn->insert_id;

    $stmt->close();

    // 2. Insert individual Pokémon statistics
    $stmt = $conn->prepare("
        INSERT INTO legacy_match_stats
            (matchup_id, player_id, showdown_pokemon_id, kills, deaths)
        VALUES (?, ?, ?, ?, ?)
    ");

    foreach ($allStats as $stat) {

        $stmt->bind_param(
            "iiiii",
            $matchId,
            $stat['playerId'],
            $stat['pokemonId'],
            $stat['kills'],
            $stat['deaths']
        );

        $stmt->execute();
    }

    $stmt->close();

    // 3. Commit everything
    $conn->commit();

    respond(200, [
        'success' => true,
        'message' => 'Legacy match successfully saved.',
        'matchId' => $matchId
    ]);

} catch (Throwable $e) {

    $conn->rollback();

    error_log($e->getMessage());

    respond(500, [
        'success' => false,
        'message' => 'Something went wrong saving the match.'
    ]);
}
