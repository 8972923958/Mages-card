// --- Card Definitions ---
const cards = [
    { name: "Fireball", type: "attack", value: 20 },
    { name: "Lightning Bolt", type: "attack", value: 15 },
    { name: "Healing Light", type: "heal", value: 15 },
    { name: "Arcane Blast", type: "spell", value: 25 },
    { name: "Mirror Trap", type: "trap", value: 0, effect: "reflect" },
    { name: "Ice Shield", type: "trap", value: 0, effect: "block" }
];

let deck = [...cards, ...cards]; // duplicate cards for bigger deck
let playerHand = [];
let computerHand = [];
let playerHP = 100;
let computerHP = 100;
let turn = "player";

// --- Shuffle Deck ---
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

deck = shuffle(deck);

// --- Draw Card ---
function drawCard() {
    if (deck.length === 0) {
        updateStatus("Deck is empty!");
        return;
    }

    const card = deck.pop();
    playerHand.push(card);
    renderHand("player");
    updateStatus(`You drew: ${card.name}`);
}

// --- Render Hand ---
function renderHand(who) {
    const handDiv = document.getElementById(`${who}-hand`);
    handDiv.innerHTML = `<h2>${who === "player" ? "Your Hand" : "Enemy Hand"}</h2>`;
    const hand = who === "player" ? playerHand : computerHand;

    hand.forEach((card, index) => {
        const cardDiv = document.createElement("div");
        cardDiv.className = `card ${card.type}`;
        cardDiv.innerHTML = `${card.name}<br>${card.value ? card.value : card.effect}`;
        if (who === "player") {
            cardDiv.onclick = () => playCard(index);
        }
        handDiv.appendChild(cardDiv);
    });
}

// --- Play Card ---
function playCard(index) {
    const card = playerHand.splice(index, 1)[0];
    renderHand("player");

    if (card.type === "attack" || card.type === "spell") {
        computerHP -= card.value;
        updateStatus(`You played ${card.name}! Enemy HP: ${computerHP}`);
    } else if (card.type === "heal") {
        playerHP += card.value;
        updateStatus(`You healed ${card.value} HP! Your HP: ${playerHP}`);
    } else if (card.type === "trap") {
        updateStatus(`You set a trap: ${card.effect}`);
    }

    if (checkWin()) return;

    setTimeout(computerTurn, 1000);
}

// --- Computer Turn ---
function computerTurn() {
    if (deck.length === 0) return;

    const card = deck.pop();
    computerHand.push(card);
    renderHand("computer");

    // computer logic: attack if HP > 30, else heal
    let chosenCard;
    if (computerHP <= 30 && computerHand.find(c => c.type === "heal")) {
        chosenCard = computerHand.find(c => c.type === "heal");
        computerHP += chosenCard.value;
        computerHand.splice(computerHand.indexOf(chosenCard), 1);
        updateStatus(`Enemy heals ${chosenCard.value} HP! Enemy HP: ${computerHP}`);
    } else {
        chosenCard = computerHand.find(c => c.type === "attack" || c.type === "spell") || computerHand[0];
        computerHP -= 0; // no real damage reflection for simplicity
        computerHand.splice(computerHand.indexOf(chosenCard), 1);
        playerHP -= chosenCard.value;
        updateStatus(`Enemy attacks with ${chosenCard.name}! Your HP: ${playerHP}`);
    }

    renderHand("computer");
    checkWin();
}

// --- Check Win ---
function checkWin() {
    if (playerHP <= 0) {
        updateStatus("You lost! Game Over.");
        return true;
    } else if (computerHP <= 0) {
        updateStatus("You won! Victory!");
        return true;
    }
    return false;
}

// --- Update Status ---
function updateStatus(msg) {
    document.getElementById("status").textContent = msg;
}

// --- Event Listeners ---
document.getElementById("draw-card").addEventListener("click", drawCard);
document.getElementById("end-turn").addEventListener("click", computerTurn);

// --- Initial Render ---
renderHand("player");
renderHand("computer");
