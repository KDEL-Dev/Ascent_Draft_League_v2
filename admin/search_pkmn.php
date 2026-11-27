
<?php

    error_reporting(E_ALL);
    ini_set('display_errors', 1);

    require_once __DIR__ . '/../includes/auth.php';

    header('Content-Type: application/json');

    // 1. Retrieve search term
    $search = trim($_GET['search'] ?? '');

    // 2. Validate search term
    if (strlen($search) < 2) {
        echo json_encode([]);
        exit;
    }

    // 3. Search Pokémon database
    $sql = "SELECT
            id,
            name,
            form,
            type1,
            type2
            FROM showdown_pokemon
            WHERE name LIKE ?
            ORDER BY name ASC, form ASC
            LIMIT 15
    ";

    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        http_response_code(500);
        echo json_encode(['error' => 'Database query failed.']);
        exit;
    }

    // 4. Bind search parameter
    $searchTerm = '%' . $search . '%';

    $stmt->bind_param("s", $searchTerm);

    // 5. Execute query
    $stmt->execute();

    $result = $stmt->get_result();

    $pokemonList = $result->fetch_all(MYSQLI_ASSOC);

    // 6. Return JSON
    echo json_encode($pokemonList);

    $stmt->close();

    ?>
