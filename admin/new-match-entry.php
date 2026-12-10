<?php
    require_once __DIR__ . '/../includes/auth.php';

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


    // --------------------
    // RETRIEVE ALL SEASONS
    // --------------------

    $seasonSql="SELECT
                id,
                season_number,
                season_name
                FROM seasons
                WHERE legacy = 1
                ORDER BY season_number DESC
    ";

    $seasonStmt = $conn->prepare($seasonSql);
    $seasonStmt->execute();

    $seasons = $seasonStmt->get_result()->fetch_all(MYSQLI_ASSOC);

    $seasonStmt->close();


    // -----------------
    // Load legacy users
    // -----------------

    $userSql = "SELECT id, team_name
                FROM legacy_users
                ORDER BY team_name ASC
    ";

    $userStmt = $conn->prepare($userSql);
    $userStmt->execute();

    $teamList = $userStmt->get_result()->fetch_all(MYSQLI_ASSOC);

    $userStmt->close();

?>


<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <link rel="stylesheet" href="../css/styles.css">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
    <script src="https://kit.fontawesome.com/4a4034fc29.js" crossorigin="anonymous"></script>

    <title>Ascent - Create New Legacy Match</title>
</head>
<body class="bg-body-secondary">

    <nav class="px-3 mb-3 sticky-top navbar navbar-expand-lg bg-dark" data-bs-theme="dark">

        <?php include '../includes/nav-main.php' ?>

    </nav>

    <main id="legacyNewEntryPage" class="container bg-white p-3">

        <div class="w-100 justify-self-start">
                
            <!-- <a href="<?= BASE_URL ?>index.php" class="btn btn-secondary">Back</a> -->

            <a href="<?= BASE_URL ?>legacy-user-stats.php" class="d-flex align-items-center">
                
                <i class="backBtn fa-solid fa-arrow-left fa-2x"></i>

            </a>
                
        </div> 

        <h2  class="text-center">Create New Legacy Entry</h2>
        <hr>

        <!-- SEASON SELECTION -->
        <div id="legacySeasonSelection" class="mb-4 p-3 border rounded bg-body-tertiary">

            <h3>Legacy Match Entry</h3>

            <label for="legacySeasonId" class="form-label">
                Select Season
            </label>

            <select id="legacySeasonId" class="form-select">

                <option value="">Select Season</option>

                <?php foreach ($seasons as $season): ?>

                    <option value="<?= (int)$season['id'] ?>">

                        <?= htmlspecialchars($season['season_name']) ?>

                    </option>

                <?php endforeach; ?>

            </select>

            <p class="text-muted small mt-2 mb-0">
                Select the season you are entering historical matches for.
                You only need to select this once.
            </p>

        </div>



        <div id="legacyTeamSelection" class="row">

            <div class="col-12 col-lg-6 mb-3">
                <label for="player1" class="form-label">
                    Player 1
                </label>

                <select id="player1" class="form-select">
                    <option value="">Select Player 1</option>

                    <?php foreach ($teamList as $team): ?>
                        <option value="<?= (int)$team['id'] ?>">
                            <?= htmlspecialchars($team['team_name']) ?>
                        </option>
                    <?php endforeach; ?>

                </select>
            </div>

            <div class="col-12 col-lg-6 mb-3">
                <label for="player2" class="form-label">
                    Player 2
                </label>

                <select id="player2" class="form-select">
                    <option value="">Select Player 2</option>

                    <?php foreach ($teamList as $team): ?>
                        <option value="<?= (int)$team['id'] ?>">
                            <?= htmlspecialchars($team['team_name']) ?>
                        </option>
                    <?php endforeach; ?>

                </select>
            </div>

            <div class="col-12 pt-3">
                <button type="button"
                        id="selectLegacyTeams"
                        class="btn btn-primary">
                    Select Teams
                </button>
            </div>

        </div>


        <!-- STEP 2: BUILD ROSTERS -->
        <div id="legacyRosterSelection" class="row d-none">

            <!-- PLAYER 1 -->
            <div class="col-12 col-lg-6 my-3">

                <h4 id="rosterPlayer1Name">Player 1</h4>

                <label for="pokemonSearch1" class="form-label">
                    Search Pokémon
                </label>

                <input type="search"
                       id="pokemonSearch1"
                       class="form-control"
                       placeholder="Search Pokémon...">

                <div id="pokemonResults1"
                     class="list-group mt-2">
                </div>

                <h5 class="mt-4">Selected Pokémon</h5>

                <div id="selectedRoster1">
                    <!-- Dynamically added -->
                </div>

            </div>


            <!-- PLAYER 2 -->
            <div class="col-12 col-lg-6 my-3">

                <h4 id="rosterPlayer2Name">Player 2</h4>

                <label for="pokemonSearch2" class="form-label">
                    Search Pokémon
                </label>

                <input type="search"
                       id="pokemonSearch2"
                       class="form-control"
                       placeholder="Search Pokémon...">

                <div id="pokemonResults2"
                     class="list-group mt-2">
                </div>

                <h5 class="mt-4">Selected Pokémon</h5>

                <div id="selectedRoster2">
                    <!-- Dynamically added -->
                </div>

            </div>

            <div class="col-12 pt-3 border-top d-flex justify-content-between">

                <button type="button"
                        id="prevLegacyTeams"
                        class="btn btn-danger">
                    Prev
                </button>

                <button type="button"
                        id="continueLegacyStats"
                        class="btn btn-primary">
                    Continue to Stats
                </button>

            </div>

        </div>


        <!-- STEP 3: MATCH STATISTICS -->
        <div id="legacyMatchStats" class="row my-3 d-none">

            <div class="col-12">
                <h3>Match Statistics</h3>
                <p class="text-danger">
                    *Record the individual Pokémon kills/deaths.
                </p>
            </div>

            <div class="col-12 col-lg-6 p-3">
                <h4 id="statsPlayer1Name"></h4>
                <div id="legacyTeam1Stats"></div>
            </div>

            <div class="col-12 col-lg-6 p-3">
                <h4 id="statsPlayer2Name"></h4>
                <div id="legacyTeam2Stats"></div>
            </div>

            <div class="col-12 col-lg-6 my-3">

                <label for="legacyMatchResult" class="form-label">
                    Match Winner
                </label>

                <select id="legacyMatchResult" class="form-select">
                    <option value="">Select Winner</option>
                </select>

            </div>

            <div class="col-12 col-lg-6 my-3">

                <label for="legacyMatchReplay" class="form-label">
                    Pokémon Showdown Replay
                </label>

                <input type="url"
                       id="legacyMatchReplay"
                       class="form-control"
                       placeholder="https://replay.pokemonshowdown.com/...">

            </div>

            <div class="col-12 pt-3 border-top d-flex justify-content-between">

                <button type="button"
                        id="prevLegacyRoster"
                        class="btn btn-danger">
                    Prev
                </button>

                <button type="button"
                        id="submitLegacyMatch"
                        class="btn btn-primary">
                    Submit Match
                </button>

            </div>

        </div>

    </div>
    </main>

    <script src="../javascript/script.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
</body>
</html>