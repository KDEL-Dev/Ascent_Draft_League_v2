<?php
    require_once __DIR__ . '/includes/auth.php';

    $userId = $_SESSION['user_id'];

    //------------------------------
    //----- RETRIEVE TEAM NAME -----
    //------------------------------

    $sql = "SELECT default_team_name 
            FROM users
            WHERE users.id = ?
    ";

    $stmt = $conn->prepare($sql);
    $stmt-> bind_param("i",$userId);
    $stmt->execute();

    $teamNameResult = $stmt->get_result();

    $teamName = $teamNameResult->fetch_assoc()['default_team_name'];



    // --------------------------------------
    // RETRIEVE LEGACY PLAYER STATISTICS
    // --------------------------------------

    $sql = "SELECT
                lu.id,
                lu.team_name,

                COUNT(DISTINCT CASE
                    WHEN lmi.result = lu.id THEN lmi.id
                END) AS total_wins,

                COUNT(DISTINCT CASE
                    WHEN (lmi.player1 = lu.id OR lmi.player2 = lu.id)
                    AND lmi.result != lu.id
                    THEN lmi.id
                END) AS total_losses,

                COALESCE(SUM(lms.kills), 0) AS total_kills,
                COALESCE(SUM(lms.deaths), 0) AS total_deaths,

                COUNT(DISTINCT lmi.id) AS total_matches

            FROM legacy_users lu

            LEFT JOIN legacy_match_info lmi
                ON lmi.player1 = lu.id OR lmi.player2 = lu.id

            LEFT JOIN legacy_match_stats lms
                ON lms.matchup_id = lmi.id
                AND lms.player_id = lu.id

            GROUP BY
                lu.id,
                lu.team_name

            ORDER BY total_wins DESC, total_kills DESC
    ";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    $legacyStats = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    $stmt->close();



    // RETRIEVE MATCH HISTORY
    // making this mainly to help me track where I am with inputting data

    $matchHistorySql =" SELECT
                        lmi.id,
                        lmi.player1 AS player1_id,
                        lmi.player2 AS player2_id,
                        lmi.season_id,
                        seasons.season_name,
                        lu1.team_name AS player1,
                        lu2.team_name AS player2,
                        CASE
                            WHEN lmi.result = lmi.player1 THEN lu1.team_name
                            WHEN lmi.result = lmi.player2 THEN lu2.team_name
                            ELSE 'Unknown'
                        END AS result,
                        lmi.match_replay,
                        lmi.created_at
                        FROM legacy_match_info lmi
                        JOIN legacy_users lu1
                            ON lu1.id = lmi.player1
                        JOIN legacy_users lu2
                            ON lu2.id = lmi.player2
                        JOIN seasons
                            ON lmi.season_id = seasons.id
                        ORDER BY lmi.created_at DESC;

    ";

    $matchHistoryStmt = $conn->prepare($matchHistorySql);
    $matchHistoryStmt->execute();

    $matchHistoryResult = $matchHistoryStmt->get_result();
    $matchHistory = $matchHistoryResult->fetch_all(MYSQLI_ASSOC);

    $matchHistoryStmt->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <link rel="stylesheet" href="css/styles.css">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
    <script src="https://kit.fontawesome.com/4a4034fc29.js" crossorigin="anonymous"></script>

    <title>Ascent - Legacy User Stats</title>
</head>
<body class="bg-body-secondary">
    <nav class="px-3 mb-3 sticky-top navbar navbar-expand-lg bg-dark" data-bs-theme="dark">
        <?php include 'includes/nav-main.php' ?>
    </nav>
    <main id="legacyPlayerStatsPage">
        <div class="container p-3 bg-white">

            <div class="w-100 d-flex justify-content-between">
            
                <!-- <a href="<?= BASE_URL ?>index.php" class="btn btn-secondary">Back</a> -->

                <a href="<?= BASE_URL ?>index.php" class="d-flex align-items-center">
                    
                    <i class="backBtn fa-solid fa-arrow-left fa-2x"></i>

                </a>

                <!-- This will be buttons/controls for stats -->
                <a href="admin/new-match-entry.php" class="ms-auto btn btn-primary">
                    <i class="fa-solid fa-plus"></i>
                    New Entry
                </a> 
             
            </div> 

            <h1 class="fs-3 text-center">Legacy - Player Stats</h1>   
            
            
            
        </div>
        <div class="container p-3 bg-white">

            
             <div class="border-top">

                <div class="mx-5 my-3 btn-group d-flex justify-content-center" role="group">

                    <input type="radio"
                        class="btn-check"
                        name="legacyPage"
                        id="lsPlayerStatsBtn"
                        autocomplete="off"
                        checked>

                    <label for="lsPlayerStatsBtn" class="btn btn-outline-primary">
                        Player Statistics
                    </label>


                    <input type="radio"
                        class="btn-check"
                        name="legacyPage"
                        id="lsMatchHistoryBtn"
                        autocomplete="off">

                    <label for="lsMatchHistoryBtn" class="btn btn-outline-primary">
                        Match History
                    </label>

                </div>
                
                <div id="lsPlayerStatistics" class="">

                    <h2 class="fs-5 mb-3 py-3 text-center border-top border-bottom">Player Statistics</h2>

                    <div class="table-responsive">

                        <table class="table table-striped table-hover table-bordered text-center align-middle">

                            <thead class="table-dark">
                                <tr>
                                    <th>Team</th>
                                    <th>Wins</th>
                                    <th>Losses</th>
                                    <th>Total Kills</th>
                                    <th>Total Deaths</th>
                                    <th>Matches Played</th>
                                </tr>
                            </thead>

                            <tbody>

                                <?php foreach ($legacyStats as $player): ?>

                                    <tr>
                                        <td>
                                            <?= htmlspecialchars($player['team_name']) ?>
                                        </td>

                                        <td><?= (int)$player['total_wins'] ?></td>

                                        <td><?= (int)$player['total_losses'] ?></td>

                                        <td><?= (int)$player['total_kills'] ?></td>

                                        <td><?= (int)$player['total_deaths'] ?></td>

                                        <td><?= (int)$player['total_matches'] ?></td>
                                    </tr>

                                <?php endforeach; ?>

                                <?php if (empty($legacyStats)): ?>
                                    <tr>
                                        <td colspan="6" class="text-center text-muted">
                                            No legacy statistics available.
                                        </td>
                                    </tr>
                                <?php endif; ?>

                            </tbody>
                        </table>
                    </div>
                </div>

                <div id="lsMatchHistory" class="d-none">

                    <h2 class="fs-5 mb-3 py-3 border-top border-bottom text-center">Match History</h2>

                    <div class="my-3 row">

                        <!-- Player Filter -->
                        <div class="col-12 col-md-3">

                            <label for="playerFilter">Player:</label>

                            <select name="playerFilter" id="playerFilter" class="form-select">

                                <option value="">All Players</option>

                                <?php foreach ($legacyStats as $player): ?>

                                    <option value="<?= (int)$player['id'] ?>">

                                        <?= htmlspecialchars($player['team_name']) ?>

                                    </option>

                                <?php endforeach ?>

                            </select>

                        </div>

                        <!-- Season Filter -->
                        <div class="col-12 col-md-3">

                            <label for="seasonFilter">Season:</label>

                            <select name="seasonFilter" id="seasonFilter" class="form-select">

                                <option value="">All Seasons</option>

                                <?php
                                    $seasons = [];

                                    foreach ($matchHistory as $match) {
                                        $seasons[$match['season_id']] = $match['season_name'];
                                    }

                                    foreach ($seasons as $seasonId => $seasonName):
                                ?>

                                    <option value="<?= (int)$seasonId ?>">
                                        <?= htmlspecialchars($seasonName) ?>
                                    </option>

                                <?php endforeach; ?>

                            </select>

                        </div>

                        <!-- Replay Filter -->
                        <div class="col-12 col-md-3">

                            <label for="replayFilter">Replay:</label>

                            <select name="replayFilter" id="replayFilter" class="form-select">

                                <option value="">All Matches</option>
                                <option value="yes">Replay</option>
                                <option value="no">No Replay</option>

                            </select>

                        </div>
                    
                    </div>

                    <div class="table-responsive">

                        <table class="table table-striped table-hover text-center table-bordered align-middle">
                            
                            <thead class="table-dark ">

                                <tr>
                                    <th>id</th>
                                    <th>Player 1</th>
                                    <th>Player 2</th>
                                    <th>Result</th>
                                    <th>Season</th>
                                    <th>Match Detail</th>
                                    <th>Replay</th>
                                </tr>

                            </thead>
                            <tbody>
                                <?php foreach($matchHistory as $match): ?>

                                    <tr
                                        data-player1="<?= (int)$match['player1_id'] ?>"
                                        data-player2="<?= (int)$match['player2_id'] ?>"
                                        data-season="<?= (int)$match['season_id'] ?>"
                                        data-replay="<?= !empty($match['match_replay']) ? 'yes' : 'no' ?>"
                                    >

                                    
                                        <td><?= $match['id'] ?></td>
                                        <td><?= $match['player1'] ?></td>
                                        <td><?= $match['player2'] ?></td>
                                        <td><?= $match['result'] ?></td>
                                        <td><?= $match['season_name'] ?></td>
                                        <td class="d-flex justify-content-center">
                                            <button data-match-id="<?= (int)$match['id'] ?>"
                                                    data-bs-toggle="modal"
                                                    data-bs-target="#matchDetailsModal"
                                                    class="view-match w-100 btn btn-primary btn-sm rounded-0">
                                                    View Details
                                            </button>
                                        </td>
                                        <td>
                                            <a href="<?= $match['match_replay'] ?>" target="_blank" class="link-primary"><?= $match['match_replay'] ?></a>
                                        </td>
                                    </tr>

                                <?php endforeach ?>

                            </tbody>

                        </table>

                    </div>
                </div>

            </div>
        </div>
        

        <div class="modal fade" id="matchDetailsModal" tabindex="-1">

            <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">

                <div class="modal-content">

                    <div class="modal-header">
                        <h5 id="legacyMatchTitle" class="modal-title">Match Details</h5>

                        <button type="button"
                                class="btn-close"
                                data-bs-dismiss="modal">
                        </button>
                    </div>

                    <div class="modal-body" id="matchDetailsContent">

                        <!-- PLAYER 1 STATISTICS -->

                        <div class="row">

                            <div class="col-12 col-lg-6">

                                <h6 id="legacyPlayer1Name" class="mb-2"></h6>

                                <div class="table-responsive mb-4">

                                    <table class="table table-bordered table-striped">

                                        <thead class="table-dark">
                                            <tr>
                                                <th>Pokemon</th>
                                                <th>Kills</th>
                                                <th>Deaths</th>
                                            </tr>
                                        </thead>

                                        <tbody id="legacyDetailTbody1">

                                        </tbody>

                                    </table>

                                </div>
                            
                            </div>

                            <!-- PLAYER 2 STATISTICS -->

                            <div class="col-12 col-lg-6">

                                <h6 id="legacyPlayer2Name" class="mb-2"></h6>

                                <div class="table-responsive mb-4">

                                    <table class="table table-bordered table-striped">

                                        <thead class="table-dark">
                                            <tr>
                                                <th>Pokemon</th>
                                                <th>Kills</th>
                                                <th>Deaths</th>
                                            </tr>
                                        </thead>

                                        <tbody id="legacyDetailTbody2">

                                        </tbody>

                                    </table>

                                </div>

                            </div>

                        </div>

                        <div class="p-2 d-flex">
                            <!-- RESULTS -->
                            <div id="legacyDetailResult" class="mb-0 alert alert-success">

                            </div>

                            <!-- REPLAY -->

                            <div id="legacyDetailReplay" class="mx-3 d-flex align-items-stretch"></div>

                            
                            

                        </div>
                        
                    </div>

                    <!-- modal footer -->
                    <div class="modal-footer w-100 d-flex justify-content-between">
                        
                        <div>
                            <button type="button"
                                    id="deleteLegacyMatchBtn"
                                    class="btn btn-danger">
                                    <i class="fa-solid fa-trash"></i>
                                Delete Matchup
                            </button>
                        </div>

                        <div>
                            <button type="button"
                                id="editLegacyMatchBtn"
                                class="btn btn-warning">
                                <i class="fa-solid fa-pen-to-square"></i>
                                Edit Stats
                            </button>

                            <button type="button"
                                    id="saveLegacyMatchBtn"
                                    class="btn btn-success d-none">
                                <i class="fa-solid fa-floppy-disk"></i>
                                Save Changes
                            </button>

                            <button type="button"
                                    id="cancelLegacyEditBtn"
                                    class="btn btn-secondary d-none">
                                Cancel
                            </button>

                        </div>
                        
                        
                    </div>

                </div>

            </div>

        </div>
    </main>
    <script src="javascript/script.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
</body>
</html>