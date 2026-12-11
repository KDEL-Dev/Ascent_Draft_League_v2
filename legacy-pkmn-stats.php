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

    //------------------------------
    //----- RETRIEVE POKEMON STATS -
    //------------------------------

    $sql = "SELECT
                sp.id AS pokemon_id,
                sp.name AS pokemon,

                SUM(lms.kills) AS total_kills,
                SUM(lms.deaths) AS total_deaths,

                SUM(lms.kills) - SUM(lms.deaths) AS kill_difference,

                SUM(CASE
                    WHEN lm.result = lu.id THEN 1
                    ELSE 0
                END) AS total_wins,

                SUM(CASE
                    WHEN lm.result <> lu.id THEN 1
                    ELSE 0
                END) AS total_losses,

                ROUND(
                    SUM(CASE WHEN lm.result = lu.id THEN 1 ELSE 0 END)
                    / COUNT(*) * 100,
                    2
                ) AS win_percentage,

                SUM(CASE
                    WHEN lms.kills = 6 THEN 1
                    ELSE 0
                END) AS total_sweeps,

                COUNT(*) AS total_matches,

                GROUP_CONCAT(
                    DISTINCT lu.team_name
                    ORDER BY lu.team_name
                    SEPARATOR ', '
                ) AS team_names

            FROM legacy_match_stats lms

            INNER JOIN showdown_pokemon sp
                ON lms.showdown_pokemon_id = sp.id

            INNER JOIN legacy_match_info lm
                ON lms.matchup_id = lm.id

            INNER JOIN legacy_users lu
                ON lms.player_id = lu.id

            GROUP BY
                sp.id,
                sp.name,
                sp.form

            ORDER BY
                total_wins DESC,
                total_kills DESC;
    ";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    $legacyStats = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    //------------------------------
    //----- RETRIEVE TEAM FILTERS --
    //------------------------------

    $sql = "SELECT DISTINCT team_name
            FROM legacy_users
            WHERE team_name IS NOT NULL
            ORDER BY team_name ASC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    $teamResults = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <link rel="stylesheet" href="css/styles.css">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
    <script src="https://kit.fontawesome.com/4a4034fc29.js" crossorigin="anonymous"></script>

    <title>Ascent - Legacy Pkmn Stats</title>
</head>
<body class="bg-body-secondary">
    <nav class="px-3 mb-3 sticky-top navbar navbar-expand-lg bg-dark" data-bs-theme="dark">
        <?php include 'includes/nav-main.php' ?>
    </nav>
    <main id="legacyPlayerStatsPage">
        <div class="container p-3 bg-white">

            <div class="w-100">
            
                <a href="<?= BASE_URL ?>index.php" class="d-flex align-items-center">
                    
                    <i class="backBtn fa-solid fa-arrow-left fa-2x"></i>

                </a>
             
            </div> 

            <h1 class="fs-3 text-center">Legacy - Pkmn Stats</h1>   
            
            
            
        </div>
        <div class="container p-3 bg-white">

            
             <div class="border-top">

                <!-- <div class="mx-5 my-3 btn-group d-flex justify-content-center" role="group">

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

                </div> -->
                
                <div id="" class="">

                    <h2 class="fs-5 mb-3 py-3 text-center border-top border-bottom">Pokemon Statistics</h2>

                    <div class="table-responsive">

                        <div class="row g-3 mb-3">

                            <!-- Pokemon Search -->
                            <div class="col-12 col-md-6">

                                <label for="pokemonSearch" class="form-label">Pokemon:</label>

                                <input
                                    type="text"
                                    id="pokemonSearch"
                                    class="form-control"
                                    placeholder="Search Pokemon..."
                                >

                            </div>

                            <!-- Team Filter -->
                            <div class="col-12 col-md-6">

                                <label for="pokemonTeamFilter" class="form-label">Team:</label>

                                    <select name="pokemonTeamFilter"
                                            id="pokemonTeamFilter"
                                            class="form-select">

                                        <option value="">All Teams</option>

                                        <?php foreach ($teamResults as $team): ?>

                                            <option value="<?= htmlspecialchars($team['team_name'], ENT_QUOTES) ?>">
                                                <?= htmlspecialchars($team['team_name']) ?>
                                            </option>

                                        <?php endforeach; ?>

                                    </select>

                                </div>

                            </div>

                            <div class="d-flex justify-content-end mb-3">

                            <button
                                type="button"
                                id="resetPokemonFilters"
                                class="btn btn-outline-secondary"
                            >
                                <i class="fa-solid fa-rotate-left me-1"></i>
                                Reset Filters
                            </button>

                        </div>

                        <table class="table table-striped table-sm table-hover table-bordered text-center align-middle">

                            <thead class="table-dark">
                                <tr>
                                    <th class="sortable" data-column="0">Pokemon ↕</th>
                                    <th class="sortable" data-column="1">Total Kills ↕</th>
                                    <th class="sortable" data-column="2">Total Deaths ↕</th>
                                    <th class="sortable" data-column="3">+/- ↕</th>
                                    <th class="sortable" data-column="4">Wins ↕</th>
                                    <th class="sortable" data-column="5">Losses ↕</th>
                                    <th class="sortable" data-column="6">Win/Loss % ↕</th>
                                    <th class="sortable" data-column="7">Sweeps ↕</th>
                                    <th class="sortable" data-column="8">Matches ↕</th>
                                    <th class="sortable" data-column="9">Teams ↕</th>
                                </tr>
                            </thead>

                            <tbody>

                                <?php foreach ($legacyStats as $player): ?>

                                    <tr
                                        data-pokemon="<?= htmlspecialchars($player['pokemon'], ENT_QUOTES) ?>"
                                        data-teams="<?= htmlspecialchars($player['team_names'] ?? '', ENT_QUOTES) ?>"
                                    >
                                        <td><?= htmlspecialchars($player['pokemon']) ?></td>

                                        <td><?= (int)$player['total_kills'] ?></td>

                                        <td><?= (int)$player['total_deaths'] ?></td>

                                        <td><?= (int)$player['kill_difference'] ?></td>

                                        <td><?= (int)$player['total_wins'] ?></td>

                                        <td><?= (int)$player['total_losses'] ?></td>

                                        <td><?= number_format((float)$player['win_percentage'], 2) ?>%</td>

                                        <td><?= (int)$player['total_sweeps'] ?></td>

                                        <td><?= (int)$player['total_matches'] ?></td>

                                        <td><?= htmlspecialchars($player['team_names'] ?? 'None') ?></td>
                                    </tr>

                                <?php endforeach; ?>

                                <?php if (empty($legacyStats)): ?>
                                    <tr>
                                        <td colspan="11" class="text-center text-muted">
                                            No Pokemon statistics available.
                                        </td>
                                    </tr>
                                <?php endif; ?>

                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
        

        
    </main>
    <script src="javascript/script.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
</body>
</html>