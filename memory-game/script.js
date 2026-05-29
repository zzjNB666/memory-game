const emojis = ["🌸", "🎵", "🎨", "🎭", "🎪", "🎬", "🎤", "🎸"];

const gameBoard = document.getElementById("gameBoard");
const timerEl = document.getElementById("timer");
const movesEl = document.getElementById("moves");
const matchesEl = document.getElementById("matches");
const restartButton = document.getElementById("restartButton");
const playAgainButton = document.getElementById("playAgainButton");
const winModal = document.getElementById("winModal");
const winMessage = document.getElementById("winMessage");

let cards = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matches = 0;
let seconds = 0;
let timerId = null;
let gameStarted = false;

function shuffle(array) {
  return array
    .map((value) => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
}

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const remainingSeconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function startTimer() {
  if (gameStarted) return;
  gameStarted = true;
  timerId = setInterval(() => {
    seconds += 1;
    timerEl.textContent = formatTime(seconds);
  }, 1000);
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
}

function createCard(emoji, index) {
  const card = document.createElement("button");
  card.className = "card";
  card.type = "button";
  card.dataset.emoji = emoji;
  card.dataset.index = String(index);
  card.setAttribute("aria-label", "未翻开的卡牌");

  card.innerHTML = `
    <span class="card-inner">
      <span class="card-face card-back"></span>
      <span class="card-face card-front">${emoji}</span>
    </span>
  `;

  card.addEventListener("click", () => handleCardClick(card));
  return card;
}

function renderBoard() {
  gameBoard.innerHTML = "";
  cards = shuffle([...emojis, ...emojis]);
  cards.forEach((emoji, index) => {
    gameBoard.appendChild(createCard(emoji, index));
  });
}

function updateStats() {
  movesEl.textContent = String(moves);
  matchesEl.textContent = String(matches);
  timerEl.textContent = formatTime(seconds);
}

function resetSelection() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function handleCardClick(card) {
  if (lockBoard || card === firstCard || card.classList.contains("matched")) return;

  startTimer();
  card.classList.add("flipped");
  card.setAttribute("aria-label", `卡牌 ${card.dataset.emoji}`);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  moves += 1;
  movesEl.textContent = String(moves);
  checkForMatch();
}

function checkForMatch() {
  const isMatch = firstCard.dataset.emoji === secondCard.dataset.emoji;

  if (isMatch) {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");
    firstCard.disabled = true;
    secondCard.disabled = true;
    matches += 1;
    matchesEl.textContent = String(matches);
    resetSelection();

    if (matches === emojis.length) {
      finishGame();
    }
    return;
  }

  lockBoard = true;
  setTimeout(() => {
    firstCard.classList.remove("flipped");
    secondCard.classList.remove("flipped");
    firstCard.setAttribute("aria-label", "未翻开的卡牌");
    secondCard.setAttribute("aria-label", "未翻开的卡牌");
    resetSelection();
  }, 1000);
}

function finishGame() {
  stopTimer();
  setTimeout(() => {
    winMessage.textContent = `用时 ${formatTime(seconds)}，共翻牌 ${moves} 次。`;
    winModal.classList.add("show");
    winModal.setAttribute("aria-hidden", "false");
  }, 500);
}

function restartGame() {
  stopTimer();
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matches = 0;
  seconds = 0;
  gameStarted = false;
  winModal.classList.remove("show");
  winModal.setAttribute("aria-hidden", "true");
  updateStats();
  renderBoard();
}

restartButton.addEventListener("click", restartGame);
playAgainButton.addEventListener("click", restartGame);

restartGame();