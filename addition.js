const MINI_GAME_ACCESS_PREFIX = "miniGameAccess:";
const REWARD_TOKEN_KEY = "miniGameRewardToken";
const BLACK_HOLE_GAME_ID = "black-hole";
const KINGFISHER_GAME_ID = "kingfisher";
const TETRIS_GAME_ID = "tetris";
const BUTTERFLY_GAME_ID = "butterfly";
const METEOR_GAME_ID = "meteor";
const RACE_GAME_ID = "race";
const GEM_GAME_ID = "gem";
const PILLBUG_GAME_ID = "pillbug";
const DANGO_SHOT_GAME_ID = "dango-shot";
const PLANET_CATCH_GAME_ID = "planet-catch";
const SHOOTING_STAR_GAME_ID = "shooting-star";
const FROG_JUMP_GAME_ID = "frog-jump";
const FRUIT_RUSH_GAME_ID = "fruit-rush";
const SPACE_BLASTER_GAME_ID = "space-blaster";
const KAIJU_DEFENSE_GAME_ID = "kaiju-defense";
const KABUTO_SUMO_GAME_ID = "kabuto-sumo";
const LESSON_CONFIG = {
  carryGoal: 5,
  kumoGoal: 20,
  nextDelayMs: 650,
};

const kumoMode = new URLSearchParams(window.location.search).get("mode") === "kumo";
const kumoAddend = document.getElementById("kumoAddend");
const kumoCourses = new Map();
const numberStrip = document.getElementById("numberStrip");
const kumoStripToggle = document.getElementById("kumoStripToggle");
const KUMO_STRIP_KEY = "additionKumoNumberStripVisible";

function setKumoStripVisible(visible, save = false) {
  numberStrip.hidden = !visible;
  kumoStripToggle.textContent = visible ? "かずのおび ON" : "かずのおび OFF";
  kumoStripToggle.setAttribute("aria-pressed", String(visible));
  if (save) {
    try {
      localStorage.setItem(KUMO_STRIP_KEY, String(visible));
    } catch (_) {
      // Keep the toggle usable even when storage is unavailable.
    }
    resizeScratch(true);
  }
}

function getKumoStripPreference() {
  try {
    return localStorage.getItem(KUMO_STRIP_KEY) !== "false";
  } catch (_) {
    return true;
  }
}
const levelTabs = [...document.querySelectorAll(".mode-button")];
const additionExercise = document.getElementById("additionExercise");
const problemText = document.getElementById("problemText");
const answerDisplay = document.getElementById("answerDisplay");
const correctCount = document.getElementById("correctCount");
const goalCount = document.getElementById("goalCount");
const feedback = document.getElementById("feedback");
const submitButton = document.getElementById("submitButton");
const backspaceButton = document.getElementById("backspaceButton");
const clearAnswerButton = document.getElementById("clearAnswerButton");
const clearScratchButton = document.getElementById("clearScratchButton");
const scratchCanvas = document.getElementById("scratchCanvas");
const scratchCtx = scratchCanvas.getContext("2d");
const completePanel = document.getElementById("completePanel");
const playBlackHoleButton = document.getElementById("playBlackHoleButton");
const playKingfisherButton = document.getElementById("playKingfisherButton");
const playTetrisButton = document.getElementById("playTetrisButton");
const playButterflyButton = document.getElementById("playButterflyButton");
const playMeteorButton = document.getElementById("playMeteorButton");
const playRaceButton = document.getElementById("playRaceButton");
const playGemButton = document.getElementById("playGemButton");
const playPillbugButton = document.getElementById("playPillbugButton");
const playDangoShotButton = document.getElementById("playDangoShotButton");
const playPlanetCatchButton = document.getElementById("playPlanetCatchButton");
const playShootingStarButton = document.getElementById("playShootingStarButton");
const playFrogJumpButton = document.getElementById("playFrogJumpButton");
const playFruitRushButton = document.getElementById("playFruitRushButton");
const playSpaceBlasterButton = document.getElementById("playSpaceBlasterButton");
const playKaijuDefenseButton = document.getElementById("playKaijuDefenseButton");
const playKabutoSumoButton = document.getElementById("playKabutoSumoButton");
playKabutoSumoButton.addEventListener("click", () => {
  if (grantMiniGameAccess(KABUTO_SUMO_GAME_ID)) {
    window.location.replace("kabuto-sumo/");
  }
});
const againButton = document.getElementById("againButton");

let activeLevel = 1;
let advanceTimer = null;
let practice = null;
let noCarryPractice;
let carryCorrect = 0;
let answer = "";
let currentProblem = null;
let lastProblemKey = "";
let drawing = false;
let dpr = 1;
let lastTouchEnd = 0;

function currentProgress() {
  return practice ? practice.correct : carryCorrect;
}

function currentGoal() {
  return practice ? practice.problems.length : LESSON_CONFIG.carryGoal;
}

function updateProgress() {
  correctCount.textContent = currentProgress();
  goalCount.textContent = `/${currentGoal()}`;
}

function resetLesson() {
  kumoCourses.clear();
  kumoAddend.disabled = false;
  noCarryPractice = { problems: shuffledNoCarryProblems(), correct: 0 };
  practice = kumoMode ? kumoCourse() : activeLevel === 1 ? noCarryPractice : null;
  carryCorrect = 0;
  lastProblemKey = "";
  updateProgress();
  completePanel.classList.add("hidden");
  clearRewardToken();
  clearScratch();
  nextProblem();
}

function nextProblem() {
  window.clearTimeout(advanceTimer);
  advanceTimer = null;
  answer = "";
  currentProblem = createProblem();
  problemText.textContent = currentProblem.text;
  feedback.textContent = " ";
  feedback.className = "feedback";
  updateAnswerDisplay();
  clearScratch();
}

function createProblem() {
  if (practice) return practice.problems[practice.correct];

  let left = 1;
  let right = 1;
  let key = "";
  do {
    left = activeLevel === 2 ? 5 : randomInt(1, 9);
    right = randomInt(10 - left, 9);
    key = `${left}+${right}`;
  } while (key === lastProblemKey);
  lastProblemKey = key;
  return {
    text: `${left} + ${right}`,
    answer: left + right,
  };
}

function shuffledNoCarryProblems() {
  const problems = [];
  for (let left = 1; left <= 8; left += 1) {
    for (let right = 1; left + right <= 9; right += 1) {
      problems.push({ text: `${left} + ${right}`, answer: left + right });
    }
  }
  return shuffleProblems(problems);
}

function shuffleProblems(problems) {
  for (let index = problems.length - 1; index > 0; index -= 1) {
    const other = randomInt(0, index);
    [problems[index], problems[other]] = [problems[other], problems[index]];
  }
  return problems;
}

function kumoCourse() {
  const right = Number(kumoAddend.value);
  if (!kumoCourses.has(right)) {
    const problems = [];
    while (problems.length < LESSON_CONFIG.kumoGoal) {
      const round = shuffleProblems(Array.from({ length: 9 }, (_, index) => index + 1));
      if (round[0] === problems.at(-1)?.left) [round[0], round[1]] = [round[1], round[0]];
      for (const left of round.slice(0, LESSON_CONFIG.kumoGoal - problems.length)) {
        problems.push({ left, text: `${left} + ${right}`, answer: left + right });
      }
    }
    kumoCourses.set(right, { problems, correct: 0 });
  }
  return kumoCourses.get(right);
}

function selectLevel(index) {
  if (activeLevel === index + 1 || currentProgress() >= currentGoal()) return;

  activeLevel = index + 1;
  practice = activeLevel === 1 ? noCarryPractice : null;
  levelTabs.forEach((tab, tabIndex) => {
    tab.setAttribute("aria-selected", String(tabIndex === index));
    tab.tabIndex = tabIndex === index ? 0 : -1;
  });
  additionExercise.setAttribute("aria-labelledby", levelTabs[index].id);
  lastProblemKey = "";
  updateProgress();
  nextProblem();
}

function appendDigit(digit) {
  if (answer.length >= 5) return;
  answer = answer === "0" ? digit : answer + digit;
  updateAnswerDisplay();
}

function updateAnswerDisplay() {
  answerDisplay.textContent = answer || "入力らん";
  answerDisplay.classList.toggle("filled", Boolean(answer));
}

function submitAnswer() {
  if (!answer || !currentProblem || advanceTimer !== null) return;
  const isCorrect = Number(answer) === currentProblem.answer;
  let advance = nextProblem;
  if (isCorrect) {
    if (practice) practice.correct += 1;
    else carryCorrect += 1;
    updateProgress();
    feedback.textContent = "せいかい！";
    feedback.className = "feedback good";
    if (currentProgress() === currentGoal()) {
      if (kumoMode) kumoAddend.disabled = true;
      advance = showComplete;
    }
  } else {
    if (practice) {
      const [missed] = practice.problems.splice(practice.correct, 1);
      practice.problems.push(missed);
    }
    feedback.textContent = practice ? "あとで もういちど！" : "ざんねん！";
    feedback.className = "feedback bad";
  }
  advanceTimer = window.setTimeout(advance, LESSON_CONFIG.nextDelayMs);
}

function showComplete() {
  issueRewardToken();
  window.location.replace("game-menu.html");
}

function grantMiniGameAccess(gameId) {
  if (!consumeRewardToken()) {
    window.location.replace("learn.html");
    return false;
  }
  sessionStorage.setItem(`${MINI_GAME_ACCESS_PREFIX}${gameId}`, "1");
  sessionStorage.setItem("miniGameReturnUrl", "learn.html");
  return true;
}
function issueRewardToken() {
  const token = String(Date.now()) + "-" + String(Math.random());
  sessionStorage.setItem(REWARD_TOKEN_KEY, token);
}

function clearRewardToken() {
  sessionStorage.removeItem(REWARD_TOKEN_KEY);
}

function consumeRewardToken() {
  const token = sessionStorage.getItem(REWARD_TOKEN_KEY);
  if (!token) return false;
  sessionStorage.removeItem(REWARD_TOKEN_KEY);
  return true;
}

function enforceRewardTokenOnRestore() {
  if (!completePanel || completePanel.classList.contains("hidden")) return;
  if (!sessionStorage.getItem(REWARD_TOKEN_KEY)) {
    window.location.replace("learn.html");
  }
}


function resizeScratch(preserve = false) {
  const rect = scratchCanvas.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.floor(rect.width * dpr));
  const height = Math.max(1, Math.floor(rect.height * dpr));
  let previous = null;
  if (preserve === true) {
    if (scratchCanvas.width === width && scratchCanvas.height === height) return;
    previous = document.createElement("canvas");
    previous.width = scratchCanvas.width;
    previous.height = scratchCanvas.height;
    previous.getContext("2d").drawImage(scratchCanvas, 0, 0);
  }
  scratchCanvas.width = width;
  scratchCanvas.height = height;
  scratchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  scratchCtx.lineCap = "round";
  scratchCtx.lineJoin = "round";
  scratchCtx.lineWidth = 5;
  scratchCtx.strokeStyle = "#071b35";
  if (previous) scratchCtx.drawImage(previous, 0, 0, width / dpr, height / dpr);
}

function clearScratch() {
  scratchCtx.clearRect(0, 0, scratchCanvas.width, scratchCanvas.height);
}

function scratchPoint(event) {
  const rect = scratchCanvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

function startDrawing(event) {
  event.preventDefault();
  drawing = true;
  scratchCanvas.setPointerCapture(event.pointerId);
  const point = scratchPoint(event);
  scratchCtx.beginPath();
  scratchCtx.moveTo(point.x, point.y);
}

function draw(event) {
  if (!drawing) return;
  event.preventDefault();
  const point = scratchPoint(event);
  scratchCtx.lineTo(point.x, point.y);
  scratchCtx.stroke();
}

function stopDrawing(event) {
  if (!drawing) return;
  drawing = false;
  scratchCanvas.releasePointerCapture(event.pointerId);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

levelTabs.forEach((tab, index) => {
  bindAppButton(tab, () => selectLevel(index));
  tab.addEventListener("keydown", (event) => {
    let nextIndex;
    switch (event.key) {
      case "ArrowLeft":
        nextIndex = (index + levelTabs.length - 1) % levelTabs.length;
        break;
      case "ArrowRight":
        nextIndex = (index + 1) % levelTabs.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = levelTabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    selectLevel(nextIndex);
    levelTabs[activeLevel - 1].focus();
  });
});

document.querySelectorAll(".key[data-key]").forEach((button) => {
  bindAppButton(button, () => appendDigit(button.dataset.key));
});
bindAppButton(backspaceButton, () => {
  answer = answer.slice(0, -1);
  updateAnswerDisplay();
});
bindAppButton(clearAnswerButton, () => {
  answer = "";
  updateAnswerDisplay();
});
bindAppButton(submitButton, submitAnswer);
bindAppButton(clearScratchButton, clearScratch);
bindAppButton(playBlackHoleButton, () => {
  if (grantMiniGameAccess(BLACK_HOLE_GAME_ID)) {
    window.location.replace("index.html");
  }
});
bindAppButton(playKingfisherButton, () => {
  if (grantMiniGameAccess(KINGFISHER_GAME_ID)) {
    window.location.replace("kingfisher.html");
  }
});
bindAppButton(playTetrisButton, () => {
  if (grantMiniGameAccess(TETRIS_GAME_ID)) {
    window.location.replace("tetris.html");
  }
});
bindAppButton(playButterflyButton, () => {
  if (grantMiniGameAccess(BUTTERFLY_GAME_ID)) {
    window.location.replace("butterfly.html");
  }
});
bindAppButton(playMeteorButton, () => {
  if (grantMiniGameAccess(METEOR_GAME_ID)) {
    window.location.replace("meteor.html");
  }
});
bindAppButton(playRaceButton, () => {
  if (grantMiniGameAccess(RACE_GAME_ID)) {
    window.location.replace("race.html");
  }
});
bindAppButton(playGemButton, () => {
  if (grantMiniGameAccess(GEM_GAME_ID)) {
    window.location.replace("gem.html");
  }
});
bindAppButton(playPillbugButton, () => {
  if (grantMiniGameAccess(PILLBUG_GAME_ID)) {
    window.location.replace("pillbug.html");
  }
});
bindAppButton(playDangoShotButton, () => {
  if (grantMiniGameAccess(DANGO_SHOT_GAME_ID)) {
    window.location.replace("dango-shot.html");
  }
});
bindAppButton(playPlanetCatchButton, () => {
  if (grantMiniGameAccess(PLANET_CATCH_GAME_ID)) {
    window.location.replace("planet-catch.html");
  }
});
bindAppButton(playShootingStarButton, () => {
  if (grantMiniGameAccess(SHOOTING_STAR_GAME_ID)) window.location.replace("shooting-star.html");
});
bindAppButton(playFrogJumpButton, () => {
  if (grantMiniGameAccess(FROG_JUMP_GAME_ID)) window.location.replace("frog-jump.html");
});
bindAppButton(playFruitRushButton, () => {
  if (grantMiniGameAccess(FRUIT_RUSH_GAME_ID)) window.location.replace("fruit-rush/");
});
bindAppButton(playSpaceBlasterButton, () => {
  if (grantMiniGameAccess(SPACE_BLASTER_GAME_ID)) window.location.replace("space-blaster/");
});
bindAppButton(playKaijuDefenseButton, () => {
  if (grantMiniGameAccess(KAIJU_DEFENSE_GAME_ID)) window.location.replace("kaiju-defense/");
});
bindAppButton(againButton, resetLesson);

scratchCanvas.addEventListener("pointerdown", startDrawing);
scratchCanvas.addEventListener("pointermove", draw);
scratchCanvas.addEventListener("pointerup", stopDrawing);
scratchCanvas.addEventListener("pointercancel", stopDrawing);
window.addEventListener("resize", resizeScratch);
document.addEventListener(
  "touchmove",
  (event) => {
    if (event.touches.length > 1) event.preventDefault();
  },
  { passive: false },
);
document.addEventListener(
  "touchend",
  (event) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 360) event.preventDefault();
    lastTouchEnd = now;
  },
  { passive: false },
);
document.addEventListener("gesturestart", (event) => event.preventDefault());
document.addEventListener("gesturechange", (event) => event.preventDefault());
document.addEventListener("gestureend", (event) => event.preventDefault());

function bindAppButton(button, handler) {
  let handledPointer = false;
  button.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    event.preventDefault();
    handledPointer = true;
    handler();
    window.setTimeout(() => {
      handledPointer = false;
    }, 450);
  });
  button.addEventListener("click", (event) => {
    if (handledPointer) {
      event.preventDefault();
      return;
    }
    handler();
  });
}

if (kumoMode) {
  const title = document.getElementById("kumoTitle");
  title.hidden = false;
  document.title = title.textContent;
  document.getElementById("additionTabs").hidden = true;
  document.getElementById("kumoCourse").hidden = false;
  setKumoStripVisible(getKumoStripPreference());
  bindAppButton(kumoStripToggle, () => setKumoStripVisible(numberStrip.hidden, true));
  additionExercise.removeAttribute("role");
  additionExercise.removeAttribute("aria-labelledby");
  kumoAddend.addEventListener("change", () => {
    if (currentProgress() >= currentGoal()) return;
    practice = kumoCourse();
    updateProgress();
    nextProblem();
  });
}

resizeScratch();
resetLesson();

window.addEventListener("pageshow", enforceRewardTokenOnRestore);
