let myActiveUserId = null; 



// -------------------------------------------------
// ---------------- REGISTER PAGE ------------------
// -------------------------------------------------



// -------------------------------------------------
// ------------------ INDEX PAGE -------------------
// -------------------------------------------------

// protect buttons
// document.getElementById('').addEventListener("click", function()
// {

// })


// -------------------------------------------------
// ---------------- DRAFT PAGE ---------------------
// -------------------------------------------------

// -------------Draft Order - Shuffle---------------
// const draftOrder = document.getElementById("draftOrder");
const randomizeBtn = document.getElementById("randomizeDraft");

if(randomizeBtn)
{
    randomizeBtn.addEventListener("click", async function() 
    {
        try
        {
            // Get seasonId from the current page URL
            const params = new URLSearchParams(window.location.search);
            const seasonId = params.get("seasonId");

            // Send request to PHP
            const response = await fetch(
                "../api/draft/randomize_draft.php",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: new URLSearchParams({
                        seasonId: seasonId
                    })
                }
            );

            const data = await response.text();

            if (!response.ok)
            {
                console.error("Randomization failed:", data);
                return;
            }

            // Refresh the page
            window.location.reload();
        }
        catch (error)
        {
            console.error("Randomization failed:", error);
        }
    });
}


// ----------- DRAFT STATE - START DRAFT ------------

const startDraftBtn = document.getElementById("startDraft");

console.log("START DRAFT BUTTON:", startDraftBtn);

if (startDraftBtn)
{
    startDraftBtn.addEventListener("click", async function()
    {
        console.log("START DRAFT BUTTON CLICKED!");

        try
        {
            const params = new URLSearchParams(window.location.search);
            const seasonId = params.get("seasonId");

            console.log("Season ID:", seasonId);

            console.log("Sending request to start_draft.php...");

            const response = await fetch(
                "../api/draft/start_draft.php",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: new URLSearchParams({
                        seasonId: seasonId
                    })
                }
            );

            console.log("HTTP STATUS:", response.status);

            const data = await response.json();

            console.log("START DRAFT RESPONSE:", data);

            if (!data.success)
            {
                console.error("START FAILED:", data.message);
                return;
            }

            console.log("DRAFT STARTED SUCCESSFULLY!");

        }
        catch(error)
        {
            console.error("STARTING DRAFT FAILED:", error);
        }
    });
}
else
{
    console.error("START DRAFT BUTTON NOT FOUND!");
}





// -------------LOADS LOGGED IN USER ROSTER to DRAFT PAGE---------------

async function loadUserDraftRoster()
{
     // Get seasonId from the current page URL
    const params = new URLSearchParams(window.location.search);
    const seasonId = params.get("seasonId");

    if (!seasonId)
    {
        console.error("Missing season ID.");
        return;
    }

    const response = await fetch(
         `../api/roster/get_roster.php?seasonId=${encodeURIComponent(seasonId)}`
    );

    // const response = await fetch('api/roster/get_roster.php');

    const data = await response.json();

    if(!data.success)
    {
        console.error(data.message);
        return;
    }

    // --------------
    // ROSTER COUNTER
    // --------------
    const draftRosterCount =    document.getElementById('draftRosterCount');

    if(draftRosterCount)
    {
        draftRosterCount.textContent =`${data.roster_count}/${data.roster_limit}`;
    }
    
    // ----------------
    // GET ROSTER LISTS
    // ----------------

    const ouRoster = document.getElementById('ouDraftRoster');
    const uuRoster = document.getElementById('uuDraftRoster');
    const ruRoster = document.getElementById('ruDraftRoster');
    const nuRoster = document.getElementById('nuDraftRoster');

    if(!ouRoster && !uuRoster && !ruRoster && !nuRoster)
    {
        return;
    }

    // ----------------
    // CLEAR OLD ROSTER
    // ----------------

    ouRoster.replaceChildren();
    uuRoster.replaceChildren();
    ruRoster.replaceChildren();
    nuRoster.replaceChildren();

    

    // ----------------
    // DISPLAY ROSTER
    // ----------------

    displayUserDraftTier(
        ouRoster,
        data.roster,
        ['OU', 'UUBL']
    );

    displayUserDraftTier(
        uuRoster,
        data.roster,
        ['UU', 'RUBL']
    );

    displayUserDraftTier(
        ruRoster,
        data.roster,
        ['RU', 'NUBL']
    );

    displayUserDraftTier(
        nuRoster,
        data.roster,
        ['NU', 'PUBL', 'PU', 'ZUBL', 'ZU']
    );

}

// -----------
function displayUserDraftTier(list, roster, tiers)
{
    const pokemonForTier = roster.filter(pokemon =>
        tiers.includes(pokemon.tier)
    );


    // ----------------
    // ADD POKEMON
    // ----------------

    pokemonForTier.forEach(pokemon => {

        const li = document.createElement('li');

        li.textContent = pokemon.name;

        list.appendChild(li);
    });


    // ----------------
    // ADD EMPTY SLOTS
    // ----------------

    for (
        let i = pokemonForTier.length;
        i < 3; //Might need to make this dynamic in the future
        i++
    )
    {
        const li = document.createElement('li');

        li.textContent = '—';

        list.appendChild(li);
    }
}



// --------------- LOAD ALL DRAFTED POKEMON ------------------

async function loadAllDraftedPokemon()
{
    // Get seasonId from the current page URL
    const params = new URLSearchParams(window.location.search);
    const seasonId = params.get("seasonId");

    if (!seasonId)
    {
        console.error("Missing season ID.");
        return;
    }

    const response = await fetch('../api/draft/get_drafted_pokemon.php', {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
            seasonId: seasonId
        })
    });

    const data = await response.json();

    if(!data.success)
    {
        console.error(data.message);
        return;
    }

    data.drafted_pokemon.forEach(pokemonId => {

        const button = document.querySelector(
            `.draftBtn[data-pokemon-id="${pokemonId}"]`
        );

        if(button)
        {
            button.textContent = "Drafted";
            button.disabled = true;

            button.classList.remove("btn-primary");
            button.classList.add("btn-secondary");
        }

    });
}

// ------------- CLEAN NAME for PokemonDB ------------------

function formatPokemonDbName(name) {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .replace('-galar', '-galarian')
        .replace('-hisui', '-hisuian')
        .replace('-paldea', '-paldean')
        .replace('-alola', '-alolan')
        .replace('-f', '-female'); // This one might cause problems later
}

// ------------ CLEAR DRAFT ----------------
function displayDraftedTier(elementId, roster, tiers)
{
    const list = document.getElementById(elementId);

    // IMPORTANT:
    // Remove everything currently in this list
    list.replaceChildren();

    // Only get Pokémon belonging to this tier
    const pokemonForTier = roster.filter(pokemon =>
        tiers.includes(pokemon.tier)
    );

    // Add the actual Pokémon
    pokemonForTier.forEach(pokemon => {

        const li = document.createElement('li');

        li.textContent = pokemon.name;

        list.appendChild(li);
    });

    // Add placeholders until there are 3 slots
    for (let i = pokemonForTier.length; i < 3; i++)
    {
        const li = document.createElement('li');

        li.textContent = '—';

        list.appendChild(li);
    }
}

// ----- HELPER - POKEMON TYPE FOR DRAFT CARD ------
function setPokemonType(element, type)
{
    if (!element) return;

    // Remove previous type badge classes
    [...element.classList]
        .filter(className => className.startsWith('typeBadge-'))
        .forEach(className => element.classList.remove(className));

    if (!type)
    {
        element.textContent = '';
        return;
    }

    element.classList.add(
        'badge',
        `typeBadge-${type.toLowerCase()}`
    );

    element.textContent = type;
}



// ------------- LOAD MOST RECENT DRAFT PICK to PREVIOUS DRAFT PICK --------------

async function loadDraftedDisplay()
{
    // Get seasonId from the current page URL
    const params = new URLSearchParams(window.location.search);
    const seasonId = params.get("seasonId");

    if (!seasonId)
    {
        console.error("Missing season ID.");
        return;
    }

    const response = await fetch('../api/draft/get_draft_picks.php', {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
            seasonId: seasonId
        })
    });

    const data = await response.json();

    if (!data.success)
    {
        console.error(data.message);
        return;
    }

    // No picks yet
    if (data.picks.length === 0)
    {
        return;
    }

    // Most recent pick
    const currentPick = data.picks[data.picks.length - 1];


    // --------------------
    // PICK OWNER
    // --------------------

    const draftPickOwner = document.getElementById('draftPickOwner');
    const drafteeTeamName = document.getElementById('drafteeTeamName');
    
    if(draftPickOwner)
    {
        draftPickOwner.textContent = currentPick.team_name;
    }

    if(drafteeTeamName)
    {
        drafteeTeamName.textContent = currentPick.team_name;
    }
    
    // --------------------
    // PICK OWNER MASCOT
    // --------------------

    const draftPickOwnerMasc = document.getElementById('draftPickOwnerMasc');
    const drafteeTeamMasc = document.getElementById('drafteeTeamMasc');

    
    if(draftPickOwnerMasc)
    {
        draftPickOwnerMasc.textContent = currentPick.team_mascot;
    }

    if(drafteeTeamMasc)
    {
        drafteeTeamMasc.textContent = currentPick.team_mascot;
    }

    // --------------------
    // POKEMON NAME
    // --------------------

    const draftPokemonName = document.getElementById('draftPokemonName');
    
    if(draftPokemonName)
    {
        draftPokemonName.textContent = currentPick.name;
    }
    

    // --------------------
    // TIER
    // --------------------

    const draftPokemonTier = document.getElementById('draftPokemonTier');
    
    if(draftPokemonTier)
    {
        draftPokemonTier.textContent = currentPick.tier;
    }

    // --------------------
    // TYPE
    // --------------------

    const draftPokemonType1 = document.getElementById('draftPokemonType1');
    const draftPokemonType2 = document.getElementById('draftPokemonType2');

    setPokemonType(draftPokemonType1, currentPick.type1);
    setPokemonType(draftPokemonType2, currentPick.type2);



    // --------------------
    // ABILITY
    // --------------------

    const draftAbility1 = document.getElementById('draftAbility1');
    const draftAbility2 = document.getElementById('draftAbility2');
    const draftHiddenAbility = document.getElementById('draftHiddenAbility');
    
    if(draftAbility1 && draftAbility2 && draftHiddenAbility)
    {
        draftAbility1.textContent = currentPick.ability_1;
        draftAbility2.textContent = currentPick.ability_2;
        draftHiddenAbility.textContent = currentPick.hidden_ability;
    }

    // --------------------
    // STATS
    // --------------------

    const draftedPkmnHp = document.getElementById('draftedPkmnHp');
    const draftedPkmnAtk = document.getElementById('draftedPkmnAtk');
    const draftedPkmnDef = document.getElementById('draftedPkmnDef');
    const draftedPkmnSpa = document.getElementById('draftedPkmnSpa');
    const draftedPkmnSpd = document.getElementById('draftedPkmnSpd');
    const draftedPkmnSpe = document.getElementById('draftedPkmnSpe');

    if(draftedPkmnHp && draftedPkmnDef && draftedPkmnSpa && draftedPkmnAtk && draftedPkmnSpd && draftedPkmnSpe)
    {
        draftedPkmnHp.textContent = currentPick.hp;
        draftedPkmnAtk.textContent = currentPick.attack;
        draftedPkmnDef.textContent = currentPick.defense;
        draftedPkmnSpa.textContent = currentPick.sp_attack;
        draftedPkmnSpd.textContent = currentPick.sp_defense;
        draftedPkmnSpe.textContent = currentPick.speed;
    }


    // --------------------
    // IMAGE
    // --------------------

    const cleanName = formatPokemonDbName(currentPick.name); // added to clean up names for pokemondb


    const image = document.createElement('img');

    image.src =
        `https://img.pokemondb.net/artwork/large/${cleanName}.jpg`;

    image.alt = currentPick.name;

    image.classList.add('draftPokemonImage'); //unsure what this is just yet

    const draftPokemonImage = document.getElementById('draftPokemonImage');
    
    if(draftPokemonImage)
    {
        draftPokemonImage.replaceChildren(image);
    }

    // --------------------
    // GET PICK OWNER ROSTER
    // --------------------

    const rosterResponse = await fetch(
        `../api/roster/get_roster.php?active_user_id=${currentPick.active_user_id}&seasonId=${seasonId}`
    );

    const rosterData = await rosterResponse.json();

    if (!rosterData.success)
    {
        console.error(rosterData.message);
        return;
    }

    // console.log("PICK OWNER ROSTER:", rosterData.roster);

    // --------------------
    // DISPLAY ROSTER
    // --------------------

    displayDraftedRoster(rosterData.roster);
}

// --------------------
// DISPLAY DRAFTED ROSTER
// --------------------

function displayDraftedRoster(roster)
{
    displayDraftedTier(
        'ouDraftDisplayRoster',
        roster,
        ['OU', 'UUBL']
    );

    displayDraftedTier(
        'uuDraftDisplayRoster',
        roster,
        ['UU', 'RUBL']
    );

    displayDraftedTier(
        'ruDraftDisplayRoster',
        roster,
        ['RU', 'NUBL']
    );

    displayDraftedTier(
        'nuDraftDisplayRoster',
        roster,
        ['NU', 'PUBL', 'PU', 'ZUBL', 'ZU']
    );
}


// ----------------------
// SORT POKEMON into TIER
// ----------------------

function displayDraftedTier(elementId, roster, tiers)
{
    const list = document.getElementById(elementId);

    if(list)
    {
        // Clear existing contents
        list.replaceChildren();

        // Get only Pokémon belonging to this tier group
        const pokemonForTier = roster.filter(pokemon =>
            tiers.includes(pokemon.tier)
        );


        // Add drafted Pokémon
        pokemonForTier.forEach(pokemon => {

            const li = document.createElement('li');

            li.textContent = pokemon.name;

            list.appendChild(li);

        });


        // Fill remaining roster slots
        for (
            let i = pokemonForTier.length;
            i < 3;
            i++
        )
        {
            const li = document.createElement('li');

            li.textContent = '—';

            list.appendChild(li);
        }
    }
}



// ---------------Draft Buttons-------------------

let draftButtons = document.querySelectorAll(".draftBtn")

// select each draft button and display id number
//created for testing purposes
draftButtons.forEach(button => {
    button.addEventListener("click", () => {
        const pokemonId = button.dataset.pokemonId;
        const seasonId = button.dataset.seasonId;

        console.log("Pokemon ID:", pokemonId);
        console.log("Season ID:", seasonId);


        fetch("../api/draft/make_pick.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                pokemon_id: pokemonId,
                seasonId: seasonId
            })
        })
        .then(async response => {
            const text = await response.text();

            console.log("HTTP STATUS:", response.status);
            console.log("RAW PHP RESPONSE:");
            console.log(text);

            return JSON.parse(text);
        })
        .then(data => {
            console.log("PHP RESPONSE:", data);

            if (!data.success) {
                alert(data.message);
                return;
            }

            loadUserDraftRoster(); 
            loadAllDraftedPokemon();
            loadDraftedDisplay();
            loadDraftState();
            loadDraftLog();
        })
        .catch(error => {
            console.error("Draft Failed:", error);
        });

        
    })
    
})

// -------------------
// DISABLE DRAFT BTNS
//--------------------

function updateDraftButtons(currentTeam)
{
    const draftButtons = document.querySelectorAll(".draftBtn");

    // Draft is not active
    if (!currentTeam)
    {
        draftButtons.forEach(button => {
            button.disabled = true;
        });

        return;
    }

    const isMyTurn =
        Number(currentTeam.id) === myActiveUserId;

    draftButtons.forEach(button => {

        // Don't enable Pokémon that has already been drafted
        if (button.textContent === "Drafted")
        {
            button.disabled = true;
            return;
        }

        button.disabled = !isMyTurn;
    });
}


// ------------ PAUSE DRAFT ------------

const pauseDraftBtn = document.getElementById("pauseDraft");

if(pauseDraftBtn)
{
    pauseDraftBtn.addEventListener("click", async function()
    {
        console.log("Pausing with:", timerRemaining);

        try
        {
            const params = new URLSearchParams(window.location.search);
            const seasonId = params.get("seasonId");

            if (!seasonId)
            {
                console.error("Missing season ID.");
                return;
            }

            const response = await fetch(
                "../api/draft/pause_draft.php",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        seasonId: Number(seasonId),
                        timer_remaining: timerRemaining
                    })
                }
            );

            const data = await response.json();

            console.log("PAUSE RESPONSE:", data);

            if (!data.success)
            {
                console.error(data.message);
                return;
            }

            stopTimer();

            await loadDraftState();
        }
        catch(error)
        {
            console.error("Pausing draft failed:", error);
        }
    });

}


// ------------ RESUME DRAFT ------------

const resumeDraftBtn = document.getElementById("resumeDraft");

if(resumeDraftBtn)
{
    resumeDraftBtn.addEventListener("click", async function()
    {
        try
        {
            const params = new URLSearchParams(window.location.search);
            const seasonId = params.get("seasonId");

            if (!seasonId)
            {
                console.error("Missing season ID.");
                return;
            }

             const response = await fetch(
                "../api/draft/resume_draft.php",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: new URLSearchParams({
                        seasonId: seasonId
                    })
                }
            );

            const data = await response.json();

            console.log("RESUME RESPONSE:", data);

            if (!data.success)
            {
                console.error(data.message);
                return;
            }

            await loadDraftState();
        }
        catch(error)
        {
            console.error("Resuming draft failed:", error);
        }
    });
}




// ----------- SKIP PICK -----------

const skipPickBtn = document.getElementById("skipPick");

if(skipPickBtn)
{
    skipPickBtn.addEventListener("click", function() 
    {
        const params = new URLSearchParams(window.location.search);
        const seasonId = params.get("seasonId");

        if (!seasonId)
        {
            console.error("Missing season ID.");
            return;
        }

        fetch("../api/draft/skip_pick.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                seasonId: seasonId
            })
        })
        .then(async response => {
            const data = await response.json();

            if (!response.ok || !data.success)
            {
                throw new Error(data.message || "Failed to skip pick.");
            }

            return data;
        })
        .then(data => {
            console.log("SKIP RESPONSE:", data);

            loadDraftState();
            loadDraftedDisplay();
        })
        .catch(error => {
            console.error("Skip Pick failed:", error);
        });
    });
}


// ------------ END DRAFT ------------

const endDraftBtn = document.getElementById("endDraft");

if (endDraftBtn)
{
    endDraftBtn.addEventListener("click", async function()
    {
        const confirmed = confirm(
            "Are you sure you want to end the draft?"
        );

        if (!confirmed)
        {
            return;
        }

        try
        {
            const params = new URLSearchParams(window.location.search);
            const seasonId = params.get("seasonId");

            if (!seasonId)
            {
                console.error("Missing season ID.");
                return;
            }

            const response = await fetch(
                "../api/draft/end_draft.php",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: new URLSearchParams({
                        seasonId: seasonId
                    })
                }
            );

            const data = await response.json();

            console.log("END DRAFT RESPONSE:", data);

            if (!response.ok || !data.success)
            {
                console.error(data.message);
                return;
            }

            // if (!data.success)
            // {
            //     console.error(data.message);
            //     return;
            // }

            // The WebSocket event will handle
            // redirecting every browser.

        }
        catch(error)
        {
            console.error("Ending draft failed:", error);
        }
    });
}




// -------------- TIMER ---------------

let timer;
let timerRemaining = 60;

const timerDisplay = document.getElementById("draftTimer");

function stopTimer()
{
    clearInterval(timer);
    timer = null;
}

function startTimer(pickStartedAt)
{
    stopTimer();

    // guard
    if(!timerDisplay)
    {
        return;
    }

    const duration = 60;

    let skipTriggered = false;

    async function updateTimer()
    {
        const startTime = new Date(
            // Use this when on hostinger
            // pickStartedAt.replace(" ", "T") + "Z"

            // Use this when testing Locally
            pickStartedAt.replace(" ", "T")

        );


        const now = new Date();

        const elapsedSeconds =
            Math.floor((now - startTime) / 1000);

        const remaining = Math.max(
            duration - elapsedSeconds,
            0
        );

        timerRemaining = remaining;
        timerDisplay.textContent = remaining;

        if (remaining <= 0 && !skipTriggered)
        {
            skipTriggered = true;

            stopTimer();

            await autoSkipPick();
        }
    }

    updateTimer();

    timer = setInterval(updateTimer, 250);
}


// ------------- TIMER - AUTO SKIP ---------------

async function autoSkipPick()
{
    try
    {
        const response = await fetch(
            "../api/draft/skip_pick.php",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams({
                    seasonId: seasonId
                })
            }
        );

        const data = await response.json();

        console.log("AUTO SKIP RESPONSE:", data);

        if (!data.success)
        {
            console.error(
                "Automatic skip failed:",
                data.message
            );

            return;
        }

        // Refresh draft information
        await loadDraftState();

        // Refresh previous pick display
        await loadDraftedDisplay();

    }
    catch (error)
    {
        console.error(
            "Automatic skip failed:",
            error
        );
    }
}



// -------------- GET DRAFT STATE ---------------

async function loadDraftState()
{
     // Get seasonId from the current page URL
    const params = new URLSearchParams(window.location.search);
    const seasonId = params.get("seasonId");

    // console.log("Season ID from URL:", seasonId);

    if (!seasonId)
    {
        console.error("Missing season ID.");
        return;
    }

    // Send seasonId to the API
    const response = await fetch(
        `../api/draft/get_draft_state.php?seasonId=${encodeURIComponent(seasonId)}`
    );

    // Check for HTTP errors before parsing JSON
    if (!response.ok)
    {
        console.error("Failed to load draft state:", response.status);
        console.error(await response.text());
        return;
    }

    const data = await response.json();

    if (!data.success)
    {
        console.error(data.message);
        return;
    }

    myActiveUserId = Number(data.my_active_user.id);

    const draftState = data.draft_state;
    const currentTeam = data.current_team;
    const futureTeam = data.future_team;

    // -------------------------
    // DRAFT DIRECTION
    // -------------------------

    const draftDirection = document.getElementById('draftDirection');

    if (draftDirection) {
        if (draftState.draft_direction === 'forward') {
            draftDirection.innerHTML = `
                <div class="d-flex flex-column align-items-center gap-5">
                    <i class="fa-solid fa-arrow-down"></i>
                    <i class="fa-solid fa-arrow-down"></i>
                    <i class="fa-solid fa-arrow-down"></i>
                </div>
            `;
        } else {
            draftDirection.innerHTML = `
                <div class="d-flex flex-column align-items-center gap-5">
                    <i class="fa-solid fa-arrow-up"></i>
                    <i class="fa-solid fa-arrow-up"></i>
                    <i class="fa-solid fa-arrow-up"></i>
                </div>
            `;
        }
    }
        
    // -------------------------
    // DRAFT IS NOT ACTIVE
    // -------------------------

    if (!draftState.is_active)
    {
        const onTheClock = document.getElementById('onTheClock');
        const nextTeam = document.getElementById('nextTeam');
        
        if(onTheClock && nextTeam)
        {
            onTheClock.textContent = '-';
            nextTeam.textContent = '-';
        }

        stopTimer();

        if (draftState.timer_remaining !== null)
        {
            timerRemaining = Number(draftState.timer_remaining);
        }

        if(timerDisplay)
        {
            timerDisplay.textContent = timerRemaining;
        }
        

        updateDraftButtons(null);

        return;
    }

 
    // -------------------------
    // ON THE CLOCK
    // -------------------------

    if (currentTeam)
    {
        document.getElementById('onTheClock').textContent =
            currentTeam.default_team_name;
    }
    else
    {
        document.getElementById('onTheClock').textContent = '-';
    }

    // -------------------------
    // ON THE CLOCK - NEXT TEAM
    // -------------------------

    if(futureTeam)
    {
        document.getElementById('nextTeam').textContent = 
        futureTeam.default_team_name;
    }
    else
    {
        document.getElementById('nextTeam').textContent = '-';
    }

    // -------------------------
    // UPDATE DRAFT BUTTONS
    // -------------------------

    updateDraftButtons(currentTeam);

    // -------------------------
    // TIMER
    // -------------------------

    startTimer(draftState.pick_started_at);


}


// -------------- LIVE DRAFT LOG ---------------

async function loadDraftLog()
{
    // Get seasonId from the current page URL
    const params = new URLSearchParams(window.location.search);
    const seasonId = params.get("seasonId");

    if (!seasonId)
    {
        console.error("Missing season ID.");
        return;
    }
    
    const response = await fetch('../api/draft/get_draft_picks.php', {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
            seasonId: seasonId
        })
    });

    const data = await response.json();

    if (!data.success)
    {
        console.error(data.message);
        return;
    }

    const draftLog = document.getElementById('draftLog');

    if(draftLog)
    {
        draftLog.replaceChildren();
    
        const picks = [...data.picks].reverse();

        picks.forEach(pick => {

            const li = document.createElement('li');
            li.classList.add('draftLogSelection')
            

            // Pick number
            const pickNumber = document.createElement('div');
            pickNumber.classList.add('px-1')
            pickNumber.textContent = pick.pick_number;

            // Team + Pokemon
            const pickInfo = document.createElement('div');

            const teamName = document.createElement('span');
            teamName.textContent = pick.team_name;

            const pokemonName = document.createElement('span');
            pokemonName.textContent = pick.name;

            pickInfo.appendChild(teamName);
            pickInfo.appendChild(pokemonName);

            // Put everything together
            li.appendChild(pickNumber);
            li.appendChild(pickInfo);

            draftLog.appendChild(li);
        });
    }
}

// -------------- DRAFT LIST TOGGLING ---------------

const tierButtons = document.querySelectorAll(".tierButton");
const tierSections = document.querySelectorAll(".tier-section");

function showTier(tier) {

    if(!tierButtons && tierSections)
    {
        return;
    }

    // Hide all tier sections
    tierSections.forEach(section => {
        section.style.display = "none";
    });

    // Show selected tier
    const selectedSection = document.getElementById(`${tier}DraftList`);

    if (selectedSection) {
        selectedSection.style.display = "flex";
    }

    // Update button styling
    tierButtons.forEach(button => {
        if (button.dataset.tier === tier) {
            button.classList.remove("btn-outline-primary");
            button.classList.add("btn-primary");
        } else {
            button.classList.remove("btn-primary");
            button.classList.add("btn-outline-primary");
        }
    });
}

// Button click events
tierButtons.forEach(button => {
    button.addEventListener("click", () => {
        showTier(button.dataset.tier);
    });
});



// --------------LOAD DATA WHEN PAGE OPENS-------------------

loadUserDraftRoster();
loadDraftedDisplay();
loadDraftState();
loadAllDraftedPokemon();
loadDraftLog();
showTier("ou");



// -------------------------------------------------
// ---------------- POKEBOX ------------------------
// -------------------------------------------------

const pokeboxButtons = document.querySelectorAll(".pokeboxBtn");
const pokeboxData = document.getElementById("pokeboxData");

// To receive season number from URL
const params = new URLSearchParams(window.location.search);
const seasonId = params.get('seasonId');


if(pokeboxButtons.length > 0 && pokeboxData)
{

    pokeboxButtons.forEach(button => {

        button.addEventListener("click", async () => {

            const pokemonId = button.dataset.pokemonId;

            const rosterCount =
                Number(pokeboxData.dataset.rosterCount);

            const rosterMax =
                Number(pokeboxData.dataset.rosterMax);

            // -----------------------------------------
            // ROSTER IS FULL → GO TO SWAP PAGE
            // -----------------------------------------

            if (rosterCount >= rosterMax) {

                window.location.href =
                    `swap-pkmn.php?seasonId=${seasonId}&add=${pokemonId}`;
                return;
            }

            // -----------------------------------------
            // ROSTER IS NOT FULL → NORMAL ADD
            // -----------------------------------------

            button.disabled = true;

            try {

                const response = await fetch(
                    "../api/pokebox/add_pkmn.php",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            season_id: Number(seasonId),
                            pokemon_id: Number(pokemonId)
                        })
                    }
                );

                const data = await response.json();

                if (data.status === "success") {

                    button.textContent = "Owned";
                    button.disabled = true;

                    // Keep the page's roster count accurate
                    pokeboxData.dataset.rosterCount =
                        rosterCount + 1;

                } else {

                    alert(
                        data.error ||
                        "Failed to add Pokémon."
                    );

                    button.disabled = false;
                }

            } catch (error) {

                console.error(
                    "Add Pokémon failed:",
                    error
                );

                alert(
                    "Something went wrong while adding the Pokémon."
                );

                button.disabled = false;
            }

        });

    });
}



// ----------------------------------------
// SWAP POKEMON PAGE
// ----------------------------------------

if (window.location.pathname.includes('swap-pkmn.php')) {

    const params = new URLSearchParams(window.location.search);
    const seasonId = params.get('seasonId')
    const addPokemonId = params.get('add');

    const dropPokemon =
        document.getElementById('dropPokemon');

    const confirmSwapBtn =
        document.getElementById('confirmSwapBtn');


    if (confirmSwapBtn && dropPokemon && addPokemonId) {

        confirmSwapBtn.addEventListener('click', async function () {

            const dropRosterId = dropPokemon.value;

            if (!dropRosterId) {

                alert('Please select a Pokémon to replace.');

                return;
            }


            const confirmed = confirm(
                'Are you sure you want to complete this swap?'
            );

            if (!confirmed) {
                return;
            }


            try {

                const response = await fetch(
                    '../api/pokebox/swap_pkmn.php',
                    {
                        method: 'POST',

                        headers: {
                            'Content-Type': 'application/json'
                        },

                        body: JSON.stringify({
                            season_id: Number(seasonId),
                            add: Number(addPokemonId),
                            drop: Number(dropRosterId)
                        })
                    }
                );


                const data = await response.json();


                if (data.status === 'success') {

                    window.location.href =
                        `pokebox.php?seasonId=${seasonId}`;

                } else {

                    alert(
                        data.error ||
                        'Swap failed.'
                    );
                }

            } catch (error) {

                console.error('Swap failed:', error);

                alert(
                    'An error occurred while completing the swap.'
                );
            }

        });

    }
}




// -------------- POKEBOX LIST TOGGLING ---------------

const pokeboxTierButtons = document.querySelectorAll(".pokeboxTierButton");
const pokeboxTierSections = document.querySelectorAll(".pokebox-tier-section");

function showPokeboxTier(tier) {

    pokeboxTierSections.forEach(section => {
        section.style.display = "none";
    });

    const selectedSection = document.getElementById(`${tier}PokeboxList`);

    if (selectedSection) {
        selectedSection.style.display = "flex";
    }

    pokeboxTierButtons.forEach(button => {
        if (button.dataset.tier === tier) {
            button.classList.remove("btn-outline-primary");
            button.classList.add("btn-primary");
        } else {
            button.classList.remove("btn-primary");
            button.classList.add("btn-outline-primary");
        }
    });
}

if (pokeboxTierButtons.length > 0 && pokeboxTierSections.length > 0) {

    pokeboxTierButtons.forEach(button => {
        button.addEventListener("click", () => {
            showPokeboxTier(button.dataset.tier);
        });
    });

    // Show OU when page loads
    showPokeboxTier("ou");
}

// -------------------------------------------------
// ---------------- ADMIN SETTINGS ---------------------
// -------------------------------------------------

const resetDraftBtn = document.getElementById('resetDraft');
if(resetDraftBtn)
{
    resetDraftBtn.addEventListener("click", function()
    {
        alert("HELLO!")
        if(!confirm("Are you sure you want to reset the draft?")) 
        return;
    })
}



// -------------------------------------------------
// ---------------- NEW MATCHUP --------------------
// -------------------------------------------------

let team1Id = null;
let team2Id = null;

let team1Name = '';
let team1Mascot = '';

let team2Name = '';
let team2Mascot = '';


const selectTeams = document.getElementById('selectTeams');

if(selectTeams)
{


    selectTeams.addEventListener('click', function () 
    {

        team1Id = document.getElementById('team1').value;
        team2Id = document.getElementById('team2').value;

        const seasonId = document.getElementById('selectTeams').dataset.seasonId


        if (!team1Id || !team2Id) {
            alert('Please select both teams.');
            return;
        }

        if (team1Id === team2Id) {
            alert('Please select two different teams.');
            return;
        }

        // fetch(
        //     '../api/matchup/get_matchup_roster.php' +
        //     '?team1_id=' + encodeURIComponent(team1Id) +
        //     '&team2_id=' + encodeURIComponent(team2Id)
        // )
        // .then(response => response.json())
        // .then(data => {

        //     if (!data.success) {
        //         alert(data.message);
        //         return;
        //     }

        // Create POST data
        const formData = new FormData();

        formData.append('seasonId', seasonId);
        formData.append('team1_id', team1Id);
        formData.append('team2_id', team2Id);

        fetch('../api/matchup/get_matchup_roster.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {

            if (!data.success) {
                alert(data.message);
                return;
            }



            // Save team information for later
            team1Name = data.team1_name;
            team1Mascot = data.team1_mascot;

            team2Name = data.team2_name;
            team2Mascot = data.team2_mascot;


            displayRoster(
                data.team1_roster,
                document.getElementById('newMatchRoster1'),
                team1Name,
                team1Mascot
            );

            displayRoster(
                data.team2_roster,
                document.getElementById('newMatchRoster2'),
                team2Name,
                team2Mascot
            );


            // Hide team selection
            document
                .getElementById('newMatchTeamSelection')
                .classList.add('d-none');

            // Show rosters
            document
                .getElementById('newMatchRosterSelection')
                .classList.remove('d-none');

        })
        .catch(error => {
            console.error(error);
            alert('Failed to load rosters.');
        });

    });
}


function displayRoster(roster, container, teamName, teamMascot) {

    container.innerHTML = '';

    const list = document.createElement('div');
    list.className = 'list-group';

    // Team heading
    const heading = document.createElement('div');
    heading.className = 'list-group-item';

    const teamHeading = document.createElement('h3');
    teamHeading.className = 'mb-0';
    teamHeading.textContent = `${teamName} ${teamMascot}`;

    heading.appendChild(teamHeading);
    list.appendChild(heading);


    // Pokémon buttons
    roster.forEach(pokemon => {

        const button = document.createElement('button');

        button.type = 'button';
        button.className = 'list-group-item list-group-item-action';

        button.textContent = pokemon.name;

        // Keep the IDs available for later
        button.dataset.pokemonId = pokemon.pokemon_id;
        button.dataset.rosterPokemonId = pokemon.roster_pokemon_id;


        button.addEventListener('click', function () {

            // Already selected?
            if (button.classList.contains('pokemon-selected')) {

                // Remove selection
                button.classList.remove('pokemon-selected');
                button.classList.remove('active');

                return;
            }


            // How many are currently selected?
            const selectedCount =
                list.querySelectorAll('.pokemon-selected').length;


            // Maximum of 6
            if (selectedCount >= 6) {
                return;
            }


            // Select Pokémon
            button.classList.add('pokemon-selected');
            button.classList.add('active');

        });


        list.appendChild(button);
    });

    container.appendChild(list);
}


const continueToStats = document.getElementById('continueToStats');

if(continueToStats)
{


    continueToStats.addEventListener('click', function () {

        const roster1 = document.getElementById('newMatchRoster1');
        const roster2 = document.getElementById('newMatchRoster2');

        const selected1 =
            roster1.querySelectorAll('.pokemon-selected');

        const selected2 =
            roster2.querySelectorAll('.pokemon-selected');


        // Make sure both teams selected at least one
        if (selected1.length === 0 || selected2.length === 0) {
            alert('Please select at least one Pokémon from each team.');
            return;
        }


        // Build stats tables
        displayStatsTable(
            roster1,
            document.getElementById('team1Stats'),
            team1Name,
            team1Mascot
        );

        displayStatsTable(
            roster2,
            document.getElementById('team2Stats'),
            team2Name,
            team2Mascot
        );


        // Populate winner dropdown
        const matchResult = document.getElementById('matchResult');

        matchResult.innerHTML = `
            <option value="">Select Winner</option>

            <option value="${team1Id}">
                ${team1Name} ${team1Mascot}
            </option>

            <option value="${team2Id}">
                ${team2Name} ${team2Mascot}
            </option>
        `;


        // Hide roster selection
        document
            .getElementById('newMatchRosterSelection')
            .classList.add('d-none');


        // Show stats
        document
            .getElementById('newMatchAddStats')
            .classList.remove('d-none');

    });
}



function displayStatsTable(
    rosterContainer,
    statsContainer,
    teamName,
    teamMascot
) {

    statsContainer.innerHTML = '';

    const selectedPokemon =
        rosterContainer.querySelectorAll('.pokemon-selected');


    const tableWrapper = document.createElement('div');
    tableWrapper.className = 'table-responsive';

    const table = document.createElement('table');
    table.className = 'table table-dark table-striped';

    table.innerHTML = `
        <thead>
            <tr>
                <th colspan="3" class="fs-4">
                    ${teamName} ${teamMascot}
                </th>
            </tr>

            <tr>
                <th>Pokemon</th>
                <th>Kills</th>
                <th>Deaths</th>
            </tr>
        </thead>

        <tbody></tbody>
    `;


    const tbody = table.querySelector('tbody');

    selectedPokemon.forEach(button => {

        const pokemonId = button.dataset.pokemonId;
        const rosterPokemonId = button.dataset.rosterPokemonId;
        const pokemonName = button.textContent;

        const row = document.createElement('tr');

        row.innerHTML = `
            <td>
                ${pokemonName}
            </td>

            <td>
                <input
                    type="number"
                    class="form-control pokemon-kills"
                    min="0"
                    max="6"
                    step="1"
                    value="0"
                    data-pokemon-id="${pokemonId}"
                    data-roster-pokemon-id="${rosterPokemonId}"
                >
            </td>

            <td>
                <input
                    type="number"
                    class="form-control pokemon-deaths"
                    min="0"
                    max="6"
                    step="1"
                    value="0"
                    data-pokemon-id="${pokemonId}"
                    data-roster-pokemon-id="${rosterPokemonId}"
                >
            </td>
        `;

        tbody.appendChild(row);
    });

    tableWrapper.appendChild(table);
    statsContainer.appendChild(tableWrapper);
}


// STAT COLLECTION

const submitMatch = document.getElementById('submitMatch');

if(submitMatch)
{
    submitMatch.addEventListener('click', function () {

        const matchData = {
            season_id: 1,

            player1_au_id: team1Id,
            player2_au_id: team2Id,

            match_result: document.getElementById('matchResult').value,
            match_replay: document.getElementById('matchReplay').value.trim(),

            team1_pokemon: [],
            team2_pokemon: []
        };

        if (!matchData.match_result) {
            alert('Please select the match winner.');
            return;
        }

        if (!matchData.match_replay) {
            alert('Please enter the Pokémon Showdown replay link.');
            return;
        }

        if (!isValidShowdownReplay(matchData.match_replay)) {
            alert('Please enter a valid Pokémon Showdown replay link.');
            return;
        }


        // TEAM 1
        document
            .querySelectorAll('#team1Stats .pokemon-kills')
            .forEach(killsInput => {

                const rosterPokemonId =
                    killsInput.dataset.rosterPokemonId;

                const deathsInput =
                    document.querySelector(
                        `#team1Stats .pokemon-deaths[data-roster-pokemon-id="${rosterPokemonId}"]`
                    );

                matchData.team1_pokemon.push({
                    roster_pkmn_id: rosterPokemonId,
                    kills: parseInt(killsInput.value) || 0,
                    deaths: parseInt(deathsInput.value) || 0
                });
            });


        // TEAM 2
        document
            .querySelectorAll('#team2Stats .pokemon-kills')
            .forEach(killsInput => {

                const rosterPokemonId =
                    killsInput.dataset.rosterPokemonId;

                const deathsInput =
                    document.querySelector(
                        `#team2Stats .pokemon-deaths[data-roster-pokemon-id="${rosterPokemonId}"]`
                    );

                matchData.team2_pokemon.push({
                    roster_pkmn_id: rosterPokemonId,
                    kills: parseInt(killsInput.value) || 0,
                    deaths: parseInt(deathsInput.value) || 0
                });
            });



        // VALIDATE TEAM KILLS / DEATHS

        const team1Kills = matchData.team1_pokemon.reduce(
            (total, pokemon) => total + pokemon.kills,
            0
        );

        const team1Deaths = matchData.team1_pokemon.reduce(
            (total, pokemon) => total + pokemon.deaths,
            0
        );

        const team2Kills = matchData.team2_pokemon.reduce(
            (total, pokemon) => total + pokemon.kills,
            0
        );

        const team2Deaths = matchData.team2_pokemon.reduce(
            (total, pokemon) => total + pokemon.deaths,
            0
        );


        if (team1Kills !== team2Deaths) {
            alert(
                `Team 1 has ${team1Kills} kills, but Team 2 has ${team2Deaths} deaths.`
            );
            return;
        }

        if (team2Kills !== team1Deaths) {
            alert(
                `Team 2 has ${team2Kills} kills, but Team 1 has ${team1Deaths} deaths.`
            );
            return;
        }



        fetch('../api/matchup/submit_matchup.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(matchData)
        })
        .then(response => response.json())
        .then(data => {

            if (!data.success) {
                alert(data.message);
                return;
            }

            alert('Match saved successfully!');

            window.location.href = `matchups.php?seasonId=${encodeURIComponent(seasonId)}`;

        })
        .catch(error => {

            console.error(error);

            alert('Failed to save match.');

        });

    });
}

function isValidShowdownReplay(url) {

    try {

        const parsedUrl = new URL(url);

        return (
            parsedUrl.protocol === 'https:' &&
            parsedUrl.hostname === 'replay.pokemonshowdown.com'
        );

    } catch {
        return false;
    }
}

// BACK BUTTONS
let prevBtnRoster = document.getElementById("prevBtnRoster");
let prevBtnStatistics = document.getElementById("prevBtnStatistics");

if (prevBtnRoster) {
    prevBtnRoster.addEventListener("click", function () {
        document.getElementById('newMatchRosterSelection').classList.add('d-none');
        document.getElementById('newMatchTeamSelection').classList.remove('d-none');
    });
}

if (prevBtnStatistics) {
    prevBtnStatistics.addEventListener("click", function () {
        document.getElementById('newMatchAddStats').classList.add('d-none');
        document.getElementById('newMatchRosterSelection').classList.remove('d-none');
    });
}



// --------------------------------
// --------- STANDINGS ------------
// --------------------------------

function loadPokemonLeaderImages()
{
    const images = document.querySelectorAll('.pkmnLeaderImg');

    images.forEach(image => {

        const pokemonName = image.dataset.pkmnName;

        const cleanName = pokemonName.toLowerCase().replace(/\s+/g, '-'); // Added .replace because names with spaces werent appearing.

        image.src =
            `https://img.pokemondb.net/artwork/large/${cleanName}.jpg`;

        image.alt = pokemonName;

    });
}

loadPokemonLeaderImages();





// ===================================
// LEGACY MATCH ENTRY
// ===================================

const legacySeasonSelect = document.getElementById('legacySeasonId');

const player1Select = document.getElementById('player1');
const player2Select = document.getElementById('player2');

const selectLegacyTeamsBtn = document.getElementById('selectLegacyTeams');

const legacyTeamSelection = document.getElementById('legacyTeamSelection');
const legacyRosterSelection = document.getElementById('legacyRosterSelection');

// Store match information
let legacyMatchData = {
    seasonId: null,
    player1: null,
    player2: null,
    roster1: [],
    roster2: [],
    result: null,
    replay: ""
};


// ===================================
// STEP 1: SELECT TEAMS
// ===================================

if(selectLegacyTeamsBtn)
{
    selectLegacyTeamsBtn.addEventListener('click', () => {

        const seasonId = legacySeasonSelect.value;
        const player1Id = player1Select.value;
        const player2Id = player2Select.value;

        // Validate season
        if (!seasonId) {
            alert("Please select a season.");
            return;
        }

        // Validate players
        if (!player1Id || !player2Id) {
            alert("Please select both players.");
            return;
        }

        // Prevent selecting the same player twice
        if (player1Id === player2Id) {
            alert("Please select two different players.");
            return;
        }

        // Store selected information
        legacyMatchData.seasonId = seasonId;

        legacyMatchData.player1 = {
            id: player1Id,
            name: player1Select.options[player1Select.selectedIndex].text
        };

        legacyMatchData.player2 = {
            id: player2Id,
            name: player2Select.options[player2Select.selectedIndex].text
        };

        // Update roster headings
        document.getElementById('rosterPlayer1Name').textContent =
            legacyMatchData.player1.name;

        document.getElementById('rosterPlayer2Name').textContent =
            legacyMatchData.player2.name;

        // Move to roster selection
        legacyTeamSelection.classList.add('d-none');
        legacyRosterSelection.classList.remove('d-none');

    });
}






// ===================================
// POKEMON SEARCH
// ===================================

async function searchPokemon(searchTerm, resultsContainer) {

    if (searchTerm.length < 2) {
        resultsContainer.innerHTML = "";
        return;
    }

    try {

        const response = await fetch(
            `search_pkmn.php?search=${encodeURIComponent(searchTerm)}`
        );

        if (!response.ok) {
            throw new Error("Failed to search Pokémon.");
        }

        const pokemonList = await response.json();

        resultsContainer.innerHTML = "";

        if (pokemonList.length === 0) {
            resultsContainer.innerHTML =
                `<div class="list-group-item">No Pokémon found.</div>`;
            return;
        }

        pokemonList.forEach(pokemon => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "list-group-item list-group-item-action";

            button.textContent =
                `${pokemon.name} (${pokemon.form}) - ${pokemon.type1}` +
                (pokemon.type2 ? ` / ${pokemon.type2}` : "");

            button.addEventListener("click", () => {
                addPokemon(pokemon, resultsContainer);
            });

            resultsContainer.appendChild(button);

        });

    } catch (error) {

        console.error(error);

        resultsContainer.innerHTML =
            `<div class="list-group-item text-danger">
                Error searching Pokémon.
            </div>`;

    }
}




const pokemonSearch1 = document.getElementById('pokemonSearch1');
const pokemonSearch2 = document.getElementById('pokemonSearch2');

const pokemonResults1 = document.getElementById('pokemonResults1');
const pokemonResults2 = document.getElementById('pokemonResults2');

if(pokemonSearch1)
{
    pokemonSearch1.addEventListener('input', () => {

        searchPokemon(
            pokemonSearch1.value.trim(),
            pokemonResults1
        );

    });

}

if(pokemonSearch2)
{
    pokemonSearch2.addEventListener('input', () => {

        searchPokemon(
            pokemonSearch2.value.trim(),
            pokemonResults2
        );

    });

}





// ===================================
// ADD POKEMON TO ROSTER
// ===================================

function addPokemon(pokemon, resultsContainer) {

    // Determine which player's search was used
    const isPlayer1 = resultsContainer.id === 'pokemonResults1';

    const roster = isPlayer1
        ? legacyMatchData.roster1
        : legacyMatchData.roster2;

    // Prevent duplicate Pokémon in the same roster
    const alreadyExists = roster.some(p => p.id === pokemon.id);

    if (alreadyExists) {
        alert("This Pokémon is already in the roster.");
        return;
    }

    // Add Pokémon to roster
    roster.push({
        id: Number(pokemon.id),
        name: pokemon.name,
        form: pokemon.form,
        type1: pokemon.type1,
        type2: pokemon.type2,
        kills: 0,
        deaths: 0
    });

    // Update the correct roster display
    renderRoster(isPlayer1);

    // Clear search results and input
    resultsContainer.innerHTML = "";

    if (isPlayer1) {
        pokemonSearch1.value = "";
        pokemonSearch1.focus();
    } else {
        pokemonSearch2.value = "";
        pokemonSearch2.focus();
    }
}


// ===================================
// DISPLAY SELECTED POKEMON
// ===================================

function renderRoster(isPlayer1) {

    const roster = isPlayer1
        ? legacyMatchData.roster1
        : legacyMatchData.roster2;

    const container = document.getElementById(
        isPlayer1 ? 'selectedRoster1' : 'selectedRoster2'
    );

    container.innerHTML = "";

    if (roster.length === 0) {
        container.innerHTML = `
            <p class="text-muted">No Pokémon selected yet.</p>
        `;
        return;
    }

    roster.forEach((pokemon, index) => {

        const pokemonElement = document.createElement("div");

        pokemonElement.className =
            "d-flex justify-content-between align-items-center border rounded p-2 mb-2";

        // Pokémon information
        const pokemonInfo = document.createElement("div");

        pokemonInfo.innerHTML = `
            <strong>${escapeHTML(pokemon.name)}</strong>
            <div class="small text-muted">
                ${escapeHTML(pokemon.form)} |
                ${escapeHTML(pokemon.type1)}
                ${pokemon.type2 ? '/ ' + escapeHTML(pokemon.type2) : ''}
            </div>
        `;

        // Remove button
        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.className = "btn btn-sm btn-danger";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {

            roster.splice(index, 1);

            renderRoster(isPlayer1);

        });

        pokemonElement.append(pokemonInfo, removeButton);

        container.appendChild(pokemonElement);

    });

}


// ===================================
// HTML ESCAPING
// ===================================

function escapeHTML(value) {

    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);

}



// ===================================
// STEP 3: CONTINUE TO MATCH STATS
// ===================================

const continueLegacyStatsBtn = document.getElementById('continueLegacyStats');
const legacyMatchStats = document.getElementById('legacyMatchStats');

if(continueLegacyStatsBtn)
{
    continueLegacyStatsBtn.addEventListener('click', () => {

        const roster1 = legacyMatchData.roster1;
        const roster2 = legacyMatchData.roster2;

        // Validate both rosters
        if (roster1.length === 0 || roster2.length === 0) {
            alert("Both players must have at least one Pokémon.");
            return;
        }

        // Generate statistics inputs
        renderPokemonStats(true);
        renderPokemonStats(false);

        // Update player headings
        document.getElementById('statsPlayer1Name').textContent =
            legacyMatchData.player1.name;

        document.getElementById('statsPlayer2Name').textContent =
            legacyMatchData.player2.name;

        // Populate winner dropdown
        populateLegacyWinnerDropdown();

        // Move to statistics section
        legacyRosterSelection.classList.add('d-none');
        legacyMatchStats.classList.remove('d-none');

    });


}

// ===================================
// GENERATE POKEMON STAT INPUTS
// ===================================


function renderPokemonStats(isPlayer1) {

    const roster = isPlayer1
        ? legacyMatchData.roster1
        : legacyMatchData.roster2;

    const container = document.getElementById(
        isPlayer1 ? 'legacyTeam1Stats' : 'legacyTeam2Stats'
    );

    container.innerHTML = '';

    const table = document.createElement('table');
    table.className = 'table table-sm table-bordered table-striped align-middle';

    table.innerHTML = `
        <thead class="table-dark">
            <tr>
                <th>Pokémon</th>
                <th style="width: 90px;">Kills</th>
                <th style="width: 90px;">Deaths</th>
            </tr>
        </thead>
        <tbody></tbody>
    `;

    const tbody = table.querySelector('tbody');

    roster.forEach(pokemon => {

        const row = document.createElement('tr');

        // Pokémon name and form
        const nameCell = document.createElement('td');

        const name = document.createElement('strong');
        name.textContent = pokemon.name;

        const form = document.createElement('div');
        form.className = 'small text-muted';
        form.textContent = pokemon.form;

        nameCell.append(name, form);

        // Kills
        const killsCell = document.createElement('td');

        const killsInput = document.createElement('input');
        killsInput.type = 'number';
        killsInput.min = '0';
        killsInput.step = '1';
        killsInput.value = pokemon.kills;
        killsInput.className = 'form-control form-control-sm';
        killsInput.setAttribute('aria-label', `${pokemon.name} kills`);

        killsInput.addEventListener('input', () => {
            pokemon.kills = killsInput.value;
        });

        killsCell.appendChild(killsInput);

        // Deaths
        const deathsCell = document.createElement('td');

        const deathsInput = document.createElement('input');
        deathsInput.type = 'number';
        deathsInput.min = '0';
        deathsInput.step = '1';
        deathsInput.value = pokemon.deaths;
        deathsInput.className = 'form-control form-control-sm';
        deathsInput.setAttribute('aria-label', `${pokemon.name} deaths`);

        deathsInput.addEventListener('input', () => {
            pokemon.deaths = deathsInput.value;
        });

        deathsCell.appendChild(deathsInput);

        row.append(nameCell, killsCell, deathsCell);

        tbody.appendChild(row);

    });

    container.appendChild(table);

}



// ===================================
// RETURN TO ROSTER SELECTION
// ===================================

const prevLegacyRosterBtn = document.getElementById('prevLegacyRoster');

if(prevLegacyRosterBtn)
{
    prevLegacyRosterBtn.addEventListener('click', () => {

        legacyMatchStats.classList.add('d-none');
        legacyRosterSelection.classList.remove('d-none');

        });


}



// ===================================
// MATCH WINNER DROPDOWN
// ===================================

function populateLegacyWinnerDropdown() {

    const winnerSelect = document.getElementById('legacyMatchResult');

    winnerSelect.innerHTML = `
        <option value="">Select Winner</option>
    `;

    const players = [
        legacyMatchData.player1,
        legacyMatchData.player2
    ];

    players.forEach(player => {

        const option = document.createElement('option');

        option.value = player.id;
        option.textContent = player.name;

        winnerSelect.appendChild(option);

    });

}




// ===================================
// SUBMIT LEGACY MATCH
// ===================================

const submitLegacyMatchBtn = document.getElementById('submitLegacyMatch');

if(submitLegacyMatchBtn)
{
    submitLegacyMatchBtn.addEventListener('click', async () => {

        // Get winner and replay
        const winnerId = document.getElementById('legacyMatchResult').value;
        const replayUrl = document.getElementById('legacyMatchReplay').value.trim();

        // Validate winner
        if (!winnerId) {
            alert("Please select a match winner.");
            return;
        }

        // Validate statistics
        const allPokemon = [
            ...legacyMatchData.roster1,
            ...legacyMatchData.roster2
        ];

        for (const pokemon of allPokemon) {

            if (
                pokemon.kills === '' ||
                pokemon.deaths === '' ||
                !Number.isInteger(Number(pokemon.kills)) ||
                !Number.isInteger(Number(pokemon.deaths)) ||
                Number(pokemon.kills) < 0 ||
                Number(pokemon.deaths) < 0
            ) {
                alert(`Please enter valid kills and deaths for ${pokemon.name}.`);
                return;
            }
        }

        // Update match data
        legacyMatchData.result = winnerId;
        legacyMatchData.replay = replayUrl;

        // Prevent multiple submissions
        submitLegacyMatchBtn.disabled = true;
        submitLegacyMatchBtn.textContent = "Saving...";

        try {

            const response = await fetch('submit_legacy_match.php', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(legacyMatchData)

            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to save match.");
            }

            alert(`Match successfully saved! Match ID: ${result.matchId}`);

            // Reset rosters and match information
            legacyMatchData = {
                seasonId: legacySeasonSelect.value,
                player1: null,
                player2: null,
                roster1: [],
                roster2: [],
                result: null,
                replay: ""
            };

            // Clear player selections
            player1Select.value = "";
            player2Select.value = "";

            // Clear displays
            document.getElementById('selectedRoster1').innerHTML = "";
            document.getElementById('selectedRoster2').innerHTML = "";

            document.getElementById('legacyTeam1Stats').innerHTML = "";
            document.getElementById('legacyTeam2Stats').innerHTML = "";

            document.getElementById('legacyMatchResult').value = "";
            document.getElementById('legacyMatchReplay').value = "";

            pokemonSearch1.value = "";
            pokemonSearch2.value = "";

            pokemonResults1.innerHTML = "";
            pokemonResults2.innerHTML = "";

            // Return to player selection
            legacyMatchStats.classList.add('d-none');
            legacyTeamSelection.classList.remove('d-none');

        } catch (error) {

            console.error(error);
            alert(error.message);

        } finally {

            submitLegacyMatchBtn.disabled = false;
            submitLegacyMatchBtn.textContent = "Submit Match";

        }

    });

}







// 
// STATS PK<MN
// 



document.addEventListener('DOMContentLoaded', function () {

    document.querySelectorAll('#legacyPlayerStatsPage th.sortable')
        .forEach(header => {

            header.addEventListener('click', function () {

                const table = header.closest('table');
                const tbody = table.querySelector('tbody');

                const column = Number(header.dataset.column);
                const ascending = header.dataset.order !== 'asc';

                const rows = Array.from(tbody.querySelectorAll('tr'))
                    .filter(row => row.cells.length === 10);

                rows.sort((a, b) => {

                    const valueA = a.cells[column].textContent.trim();
                    const valueB = b.cells[column].textContent.trim();

                    const numA = parseFloat(valueA.replace(/[% ,]/g, ''));
                    const numB = parseFloat(valueB.replace(/[% ,]/g, ''));

                    let comparison;

                    if (
                        valueA !== '' &&
                        valueB !== '' &&
                        !isNaN(numA) &&
                        !isNaN(numB)
                    ) {
                        comparison = numA - numB;
                    } else {
                        comparison = valueA.localeCompare(valueB);
                    }

                    return ascending ? comparison : -comparison;

                });

                rows.forEach(row => tbody.appendChild(row));

                table.querySelectorAll('th.sortable').forEach(th => {
                    th.dataset.order = '';
                    th.textContent = th.textContent
                        .replace(/[▲▼↕]/g, '')
                        .trim() + ' ↕';
                });

                header.dataset.order = ascending ? 'asc' : 'desc';

                header.textContent = header.textContent
                    .replace(/[▲▼↕]/g, '')
                    .trim() + (ascending ? ' ▲' : ' ▼');

            });

        });

});





// ================================
// LEGACY POKEMON STATS FILTERS
// ================================

const pokemonSearch = document.getElementById('pokemonSearch');
const pokemonTeamFilter = document.getElementById('pokemonTeamFilter');
const resetPokemonFilters = document.getElementById('resetPokemonFilters');

const pokemonStatsRows = document.querySelectorAll(
    '#legacyPlayerStatsPage tbody tr[data-pokemon]'
);


function filterPokemonStats() {

    const search = pokemonSearch.value.toLowerCase().trim();
    const selectedTeam = pokemonTeamFilter.value;

    pokemonStatsRows.forEach(row => {

        const pokemon = row.dataset.pokemon.toLowerCase();

        const teams = row.dataset.teams
            .split(',')
            .map(team => team.trim());

        // POKEMON SEARCH
        const searchMatch = pokemon.includes(search);

        // TEAM FILTER
        const teamMatch =
            selectedTeam === '' ||
            teams.includes(selectedTeam);

        // SHOW OR HIDE ROW
        row.classList.toggle(
            'd-none',
            !(searchMatch && teamMatch)
        );

    });

}


// LISTEN FOR FILTER CHANGES

if (pokemonSearch && pokemonTeamFilter) {

    pokemonSearch.addEventListener('input', filterPokemonStats);

    pokemonTeamFilter.addEventListener('change', filterPokemonStats);

}


// RESET FILTERS

if (resetPokemonFilters) {

    resetPokemonFilters.addEventListener('click', function() {

        pokemonSearch.value = '';
        pokemonTeamFilter.value = '';

        filterPokemonStats();

    });

}










// ================================
//  LEGACY STATS
// ================================

// Page Buttons
const lsPlayerStatsBtn = document.getElementById('lsPlayerStatsBtn');
const lsMatchHistoryBtn = document.getElementById('lsMatchHistoryBtn');

// Legacy Stat Pages
const lsPlayerStatistics = document.getElementById('lsPlayerStatistics');
const lsMatchHistory = document.getElementById('lsMatchHistory');

if(lsPlayerStatsBtn && lsMatchHistoryBtn)
{
    lsPlayerStatsBtn.addEventListener("click", function(){
    
        lsMatchHistory.classList.add("d-none")
        lsPlayerStatistics.classList.remove("d-none");

    })

    lsMatchHistoryBtn.addEventListener("click", function(){
        
        lsPlayerStatistics.classList.add("d-none")
        lsMatchHistory.classList.remove("d-none");

    })

}


// ================================
//  LEGACY MATCH STATS - FILTERS
// ================================


// ================================
// LEGACY MATCH HISTORY FILTERS
// ================================

const playerFilter = document.getElementById('playerFilter');
const seasonFilter = document.getElementById('seasonFilter');
const replayFilter = document.getElementById('replayFilter');


// FILTER MATCH HISTORY
function filterMatchHistory() {

    const selectedPlayer = playerFilter.value;
    const selectedSeason = seasonFilter.value;
    const selectedReplay = replayFilter.value;

    const matchRows = document.querySelectorAll(
        '#lsMatchHistory tbody tr[data-player1]'
    );

    matchRows.forEach(row => {

        const player1 = row.dataset.player1;
        const player2 = row.dataset.player2;
        const season = row.dataset.season;
        const replay = row.dataset.replay;

        // PLAYER FILTER
        const playerMatch =
            selectedPlayer === '' ||
            player1 === selectedPlayer ||
            player2 === selectedPlayer;

        // SEASON FILTER
        const seasonMatch =
            selectedSeason === '' ||
            season === selectedSeason;

        // REPLAY FILTER
        const replayMatch =
            selectedReplay === '' ||
            replay === selectedReplay;


        // SHOW OR HIDE MATCH
        if (playerMatch && seasonMatch && replayMatch) {

            row.classList.remove('d-none');

        } else {

            row.classList.add('d-none');

        }

    });

}


// LISTEN FOR FILTER CHANGES

if (playerFilter && seasonFilter && replayFilter) {

    playerFilter.addEventListener('change', filterMatchHistory);

    seasonFilter.addEventListener('change', filterMatchHistory);

    replayFilter.addEventListener('change', filterMatchHistory);

}

// ===================================
// CURRENT MATCH
// ===================================

let currentLegacyMatch = null;


// -------------------------------------------------
// -------------LEGACY: GET MATCH DETAIL-----------
// -------------------------------------------------

function renderLegacyMatchDetails(match) 
    {
        const legacyDetailTbody1 = document.getElementById('legacyDetailTbody1');
        const legacyDetailTbody2 = document.getElementById('legacyDetailTbody2');

        legacyDetailTbody1.innerHTML = '';
        legacyDetailTbody2.innerHTML = '';

        // ======================================
        // DISPLAY TEAM NAMES
        // ======================================

        const player1Winner = Number(match.result) === Number(match.player1);
        const player2Winner = Number(match.result) === Number(match.player2);

        document.getElementById('legacyPlayer1Name').innerHTML = `
            ${escapeHTML(match.player1_name)}
            ${player1Winner ? '<span class="badge bg-success ms-2">Winner</span>' : ''}
        `;

        document.getElementById('legacyPlayer2Name').innerHTML = `
            ${escapeHTML(match.player2_name)}
            ${player2Winner ? '<span class="badge bg-success ms-2">Winner</span>' : ''}
        `;

        // Show teams in header
        document.getElementById('legacyMatchTitle').textContent =
            `Match Details: ${match.player1_name} vs ${match.player2_name}`;

        // ======================================
        // DISPLAY PLAYER STATISTICS
        // ======================================

        const player1Stats = (match.stats || []).filter(stat =>
            Number(stat.player_id) === Number(match.player1)
        );

        const player2Stats = (match.stats || []).filter(stat =>
            Number(stat.player_id) === Number(match.player2)
        );


        // ======================================
        // CREATE STATISTIC ROWS
        // ======================================

        function createStatRow(stat) {

            const row = document.createElement('tr');

            row.dataset.statId = stat.id;

            row.innerHTML = `
                <td>${escapeHTML(stat.pokemon_name)} (${escapeHTML(stat.pokemon_form)})</td>

                <td>
                    <input type="number"
                        class="form-control form-control-sm legacy-edit-kills"
                        value="${Number(stat.kills ?? 0)}"
                        min="0"
                        step="1"
                        disabled>
                </td>

                <td>
                    <input type="number"
                        class="form-control form-control-sm legacy-edit-deaths"
                        value="${Number(stat.deaths ?? 0)}"
                        min="0"
                        step="1"
                        disabled>
                </td>
            `;

            return row;
        }


        // ======================================
        // APPEND PLAYER 1 ROWS
        // ======================================

        player1Stats.forEach(stat => {

            const row = createStatRow(stat);

            legacyDetailTbody1.appendChild(row);

        });


        // ======================================
        // APPEND PLAYER 2 ROWS
        // ======================================

        player2Stats.forEach(stat => {

            const row = createStatRow(stat);

            legacyDetailTbody2.appendChild(row);

        });

    }





// I questioned why I was using this method instead of just putting php straight into legacy user stat.
// I'm using this because this will retrieve data one at a time oppose to loading up all the data on page load.

// ===================================
// VIEW MATCH
// ===================================
document.querySelectorAll('.view-match').forEach(button => {

    button.addEventListener('click', async function () {

        const matchId = this.dataset.matchId;

        const content = document.getElementById('matchDetailsContent');

        const legacyDetailReplay = document.getElementById('legacyDetailReplay');
        const legacyDetailResult = document.getElementById('legacyDetailResult');

        // Reset modal
        legacyDetailReplay.textContent = '';
        legacyDetailResult.innerHTML = '';

        toggleLegacyEditMode(false);

        try {

            const response = await fetch(
                `api/legacyInfo/get-match-details.php?match_id=${matchId}`
            );

            if (!response.ok) {
                throw new Error('Failed to retrieve match details');
            }

            const match = await response.json();

            if (match.error) {
                content.textContent = match.error;
                return;
            }

            // Store original match
            currentLegacyMatch = match;

            // Render match details
            renderLegacyMatchDetails(match);

            // Display result
            legacyDetailResult.innerHTML = `
                <h5 class="mb-0 d-flex justify-content-center align-items-center">
                    Winner: ${escapeHTML(match.result_name)}
                </h5>
            `;

            // Display replay
            if (match.match_replay) {

                legacyDetailReplay.innerHTML = `
                    <a href="${escapeHTML(match.match_replay)}"
                       target="_blank"
                       rel="noopener noreferrer"
                       class="px-3 btn btn-primary d-flex justify-content-center align-items-center">
                        View Replay
                    </a>
                `;

            } else {

                legacyDetailReplay.textContent = 'No replay available';

            }

        } catch (error) {

            content.textContent = 'Unable to load match details.';

            console.error(error);

        }

    });

});


// ===================================
// LEGACY MATCH EDITING
// ===================================

const editLegacyMatchBtn = document.getElementById('editLegacyMatchBtn');
const saveLegacyMatchBtn = document.getElementById('saveLegacyMatchBtn');
const cancelLegacyEditBtn = document.getElementById('cancelLegacyEditBtn');


function toggleLegacyEditMode(editing) 
{

    const inputs = document.querySelectorAll(
        '#matchDetailsContent input[type="number"]'
    );

    inputs.forEach(input => {
        input.disabled = !editing;
    });

    editLegacyMatchBtn.classList.toggle('d-none', editing);
    saveLegacyMatchBtn.classList.toggle('d-none', !editing);
    cancelLegacyEditBtn.classList.toggle('d-none', !editing);

}


// ===================================
// EDIT
// ===================================

editLegacyMatchBtn.addEventListener('click', function() {

    toggleLegacyEditMode(true);

});


// ===================================
// CANCEL
// ===================================

cancelLegacyEditBtn.addEventListener('click', function() {

    if (!currentLegacyMatch) return;

    // Restore original statistics
    renderLegacyMatchDetails(currentLegacyMatch);

    // Exit edit mode
    toggleLegacyEditMode(false);

});


// ===================================
// ************* SAVE **************
// ===================================

saveLegacyMatchBtn.addEventListener('click', async function() {

    if (!currentLegacyMatch) return;

    const rows = document.querySelectorAll(
        '#matchDetailsContent tbody tr'
    );

    const updatedStats = [];

    // ======================================
    // COLLECT UPDATED STATISTICS
    // ======================================

    for (const row of rows) {

        const killsInput = row.querySelector('.legacy-edit-kills');
        const deathsInput = row.querySelector('.legacy-edit-deaths');

        // Check inputs are valid
        if (
            killsInput.value.trim() === '' ||
            deathsInput.value.trim() === '' ||
            !killsInput.checkValidity() ||
            !deathsInput.checkValidity()
        ) {
            alert('Please enter valid kills and deaths values.');
            return;
        }

        updatedStats.push({

            stat_id: Number(row.dataset.statId),

            kills: Number(killsInput.value),

            deaths: Number(deathsInput.value)

        });

    }


    // ======================================
    // SEND DATA TO PHP
    // ======================================

    try {

        saveLegacyMatchBtn.disabled = true;

        const response = await fetch(
            'api/legacyInfo/update-match-details.php',
            {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({

                    match_id: currentLegacyMatch.id,

                    stats: updatedStats

                })
            }
        );

        const result = await response.json();

        if (!response.ok || result.error) {
            throw new Error(result.error || 'Unable to save changes');
        }


        // ======================================
        // RELOAD UPDATED MATCH
        // ======================================

        const matchResponse = await fetch(
            `api/legacyInfo/get-match-details.php?match_id=${currentLegacyMatch.id}`
        );

        if (!matchResponse.ok) {
            throw new Error('Changes saved, but unable to reload match details.');
        }

        const updatedMatch = await matchResponse.json();

        if (updatedMatch.error) {
            throw new Error(updatedMatch.error);
        }

        // Replace original match data
        currentLegacyMatch = updatedMatch;

        // Render refreshed statistics
        renderLegacyMatchDetails(currentLegacyMatch);

        // Exit editing mode
        toggleLegacyEditMode(false);

        alert('Match statistics updated successfully!');


    } catch (error) {

        console.error(error);

        alert(error.message);

    } finally {

        saveLegacyMatchBtn.disabled = false;

    }

});


// ===================================
// DELETE LEGACY MATCH
// ===================================

const deleteLegacyMatchBtn = document.getElementById('deleteLegacyMatchBtn');


deleteLegacyMatchBtn.addEventListener('click', async function() {

    if (!currentLegacyMatch) return;

    const matchId = currentLegacyMatch.id;

    const confirmed = confirm(
        `Are you sure you want to delete this matchup?\n\n` +
        `${currentLegacyMatch.player1_name} vs ${currentLegacyMatch.player2_name}\n\n` +
        `This will permanently delete the match and its statistics.`
    );

    if (!confirmed) return;

    try {

        deleteLegacyMatchBtn.disabled = true;

        const response = await fetch(
            'api/legacyInfo/delete-match-details.php',
            {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    match_id: matchId
                })
            }
        );

        const result = await response.json();

        if (!response.ok || result.error) {
            throw new Error(result.error || 'Unable to delete match');
        }

        // Close modal
        const modalElement = document.getElementById('matchDetailsModal');

        const modal = bootstrap.Modal.getInstance(modalElement);

        modal.hide();

        // Clear current match
        currentLegacyMatch = null;

        // Remove deleted match from match history table
        const matchButton = document.querySelector(
            `.view-match[data-match-id="${matchId}"]`
        );

        if (matchButton) {
            matchButton.closest('tr').remove();

            window.location.reload();
        }

        alert('Match deleted successfully!');

    } catch (error) {

        console.error(error);

        alert(error.message);

    } finally {

        deleteLegacyMatchBtn.disabled = false;

    }

});


console.log("READ JE")






// =================================================
// ******************* SETTINGS ********************
// =================================================

// ----- EDIT COMPETITORS - COMPETITOR STATUS ------

document.querySelectorAll('.competitor-status').forEach(select => {
    select.addEventListener('change', async function () {

        const previousStatus = this.value === 'Yes' ? 'No' : 'Yes';

        const data = new URLSearchParams({
            user_id: this.dataset.userId,
            status: this.value
        });

        this.disabled = true;

        try {
            const response = await fetch(window.location.href, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: data
            });

            if (!response.ok) {
                throw new Error('Failed to update competitor.');
            }

        } catch (error) {
            this.value = previousStatus;
            alert(error.message);

        } finally {
            this.disabled = false;
        }
    });
});






// -------------------------------------------------
// ------------------ WEB SOCKET -------------------
// -------------------------------------------------

// const socket = new WebSocket('ws://localhost:8080');
const socket = new WebSocket('wss://ascent-web-server.onrender.com');

// Automatically use localhost when testing locally, and Render when live
// const wsProtocol = window.location.protocol === 'https:' ? 'wss://' : 'ws://';
// const wsHost = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') 
//     ? 'localhost:8080' 
//     : 'ascent-web-server.onrender.com';

// const socket = new WebSocket(`${wsProtocol}${wsHost}`);



socket.onopen = function() {
    console.log('WebSocket connected successfully.');
    console.log('Connected to:', socket.url);
};

socket.onmessage = async function(event) 
{
    // const data = JSON.parse(event.data);

    // console.log("DRAFT EVENT RECEIVED:", data);

    // //----- DRAFT STARTED -----

    // if (data.type === "draft_started")
    // {
    //     console.log("DRAFT HAS STARTED!");
        
    //     // ADDED RELOAD
    //     window.location.reload();

    //     // If I remove reload() then turn these back on

    //     // await loadDraftState();
    //     // await loadUserDraftRoster();
    //     // await loadAllDraftedPokemon();
    //     // await loadDraftedDisplay();
    //     // await loadDraftLog();
    // }


    console.log("RAW WEBSOCKET MESSAGE:", event.data);

    let data;

    try {
        data = JSON.parse(event.data);
    }
    catch(error) {
        console.error("Invalid WebSocket JSON:", error);
        return;
    }

    console.log("DRAFT EVENT RECEIVED:", data);

    if (data.type === "draft_started")
    {
        console.log("DRAFT HAS STARTED!");
        window.location.reload();
        return;
    }

    if (data.type === "draft_ended")
    {
        console.log("DRAFT HAS ENDED!");

        stopTimer();

        const seasonId = data.season_id;

        if (!seasonId) {
            console.error("Season ID missing.");
            return;
        }

        window.location.href =
            `roster.php?seasonId=${encodeURIComponent(seasonId)}`;

        return;
    }

    if (data.type === "draft_paused")
    {
        stopTimer();
        await loadDraftState();
    }

    if (data.type === "draft_resumed")
    {
        await loadDraftState();
    }

    if (data.type === "draft_pick")
    {
        await loadUserDraftRoster();
        await loadAllDraftedPokemon();
        await loadDraftedDisplay();
        await loadDraftState();
        await loadDraftLog();
    }

    if (data.type === "draft_skipped")
    {
        await loadDraftState();
        await loadDraftedDisplay();
        await loadDraftLog();
    }

};




socket.onclose = function() {
    console.log('WebSocket disconnected');
};

socket.onerror = function(error) {
    console.error('WebSocket error:', error);
};


// POPOVER

document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-bs-toggle="popover"]')
        .forEach(button => {
            new bootstrap.Popover(button);
        });
});