<?php

// error_reporting(E_ALL);
// ini_set('display_errors', 1);

header('Content-Type: application/json');

require_once __DIR__ . '/../../includes/connection.php';


// --------------------------------------------------
// Load Showdown Pokémon data
// --------------------------------------------------

$jsonFile = __DIR__ . '/../../showdown/pokedex.json';

$showdownData = json_decode(
    file_get_contents($jsonFile),
    true
);

if ($showdownData === null) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Could not read or decode pokedex.json'
    ]);

    exit;
}


// --------------------------------------------------
// Prepare database statement
// --------------------------------------------------

$stmt = $conn->prepare("
    INSERT INTO showdown_pokemon
        (
            showdown_key,
            showdown_id,
            name,
            form,
            type1,
            type2,
            hp,
            attack,
            defense, 
            sp_attack,
            sp_defense,
            speed,
            ability_1,
            ability_2,
            hidden_ability,
            created_at
        )
    VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())

    ON DUPLICATE KEY UPDATE
        showdown_id = VALUES(showdown_id),
        name = VALUES(name),
        form = VALUES(form),
        type1 = VALUES(type1),
        type2 = VALUES(type2),
        hp = VALUES(hp),
        attack = VALUES(attack),
        defense = VALUES(defense),
        sp_attack = VALUES(sp_attack),
        sp_defense = VALUES(sp_defense),
        speed = VALUES(speed),
        ability_1 = VALUES(ability_1),
        ability_2 = VALUES(ability_2),
        hidden_ability = VALUES(hidden_ability),
        updated_at = NOW()
");

if (!$stmt) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to prepare database statement',
        'error' => $conn->error
    ]);

    exit;
}


// --------------------------------------------------
// Counters
// --------------------------------------------------

$processed = 0;
$skipped = 0;


// --------------------------------------------------
// Process every Pokémon
// --------------------------------------------------

foreach ($showdownData as $pkmnKey => $pkmn) {

    // ----------------------------------------------
    // Skip nonstandard Pokémon
    // ----------------------------------------------

    if (
        isset($pkmn['isNonstandard']) &&
        $pkmn['isNonstandard'] !== false &&
        $pkmn['isNonstandard'] !== 'Past'
    ) {
        $skipped++;
        continue;
    }


    // ----------------------------------------------
    // Skip cosmetic forms
    // ----------------------------------------------

    if (
        isset($pkmn['isCosmeticForme']) &&
        $pkmn['isCosmeticForme'] === true
    ) {
        $skipped++;
        continue;
    }


    // ----------------------------------------------
    // Get Pokémon ID
    // ----------------------------------------------

    if (isset($pkmn['num'])) {

        $showdownId = $pkmn['num'];

    } elseif (
        isset($pkmn['baseSpecies']) &&
        isset(
            $showdownData[strtolower($pkmn['baseSpecies'])]['num']
        )
    ) {

        $showdownId =
            $showdownData[strtolower($pkmn['baseSpecies'])]['num'];

    } else {

        error_log(
            "Skipping {$pkmnKey}: no Showdown ID available"
        );

        $skipped++;
        continue;
    }


    // ----------------------------------------------
    // Get Pokémon data
    // ----------------------------------------------

    // The JSON key is Showdown's unique identifier.
    $showdownKey = strtolower($pkmnKey);

    $name = $pkmn['name'] ?? 'Unknown';

    $form = $pkmn['forme']
        ?? ($pkmn['baseForme'] ?? 'Base');

    $type1 = $pkmn['types'][0] ?? null;

    $type2 = $pkmn['types'][1] ?? null;

    $hp = $pkmn['baseStats']['hp'] ?? null;

    $attack = $pkmn['baseStats']['atk'] ?? null;

    $defense = $pkmn['baseStats']['def'] ?? null;

    $sp_attack = $pkmn['baseStats']['spa'] ?? null;

    $sp_defense = $pkmn['baseStats']['spd'] ?? null;

    $speed = $pkmn['baseStats']['spe'] ?? null;

    $ability_1 = $pkmn['abilities']['0'] ?? null;

    $ability_2 = $pkmn['abilities']['1'] ?? null;

    $hidden_ability = $pkmn['abilities']['H'] ?? null;

    // ----------------------------------------------
    // Insert / update Pokémon
    // ----------------------------------------------

    $stmt->bind_param(
        "sissssiiiiiisss",
        $showdownKey,
        $showdownId,
        $name,
        $form,
        $type1,
        $type2,
        $hp,
        $attack,
        $defense,
        $sp_attack,
        $sp_defense,
        $speed,
        $ability_1,
        $ability_2,
        $hidden_ability
    );


    if (!$stmt->execute()) {

        error_log(
            "Failed to import {$showdownKey}: {$stmt->error}"
        );

        $skipped++;
        continue;
    }


    $processed++;
}


// --------------------------------------------------
// Clean up
// --------------------------------------------------

$stmt->close();

$conn->close();


// --------------------------------------------------
// Return result
// --------------------------------------------------

echo json_encode([
    'status' => 'success',
    'processed' => $processed,
    'skipped' => $skipped
]);