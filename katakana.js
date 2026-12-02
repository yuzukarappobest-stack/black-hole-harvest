const LESSON_CONFIG = {
  requiredCorrect: 8,
  matchRequiredCorrect: 10,
  nextLetterDelayMs: 520,
  listenReplayDelayMs: 260,
  maxLevel: 4,
  defaultMode: "listen",
};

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

function toKatakana(text) {
  return text.replace(/[\u3041-\u3096]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 0x60));
}

function toKatakanaList(items) {
  return items.map((item) => (Array.isArray(item) ? toKatakanaList(item) : toKatakana(item)));
}

const letters = toKatakanaList([
  "あ", "い", "う", "え", "お",
  "か", "き", "く", "け", "こ",
  "さ", "し", "す", "せ", "そ",
  "た", "ち", "つ", "て", "と",
  "な", "に", "ぬ", "ね", "の",
  "は", "ひ", "ふ", "へ", "ほ",
  "ま", "み", "む", "め", "も",
  "や", "ゆ", "よ",
  "ら", "り", "る", "れ", "ろ",
  "わ", "を", "ん",
]);

const similarGroups = toKatakanaList([
  ["あ", "お", "め", "ぬ", "の"],
  ["い", "り", "こ", "に"],
  ["う", "つ", "ら", "ろ", "る"],
  ["え", "そ", "ん"],
  ["か", "や", "が"],
  ["き", "さ", "ち"],
  ["く", "へ", "し"],
  ["け", "は", "ほ"],
  ["た", "な", "に"],
  ["ま", "も", "ほ"],
  ["れ", "わ", "ね"],
]);

const listenWords = Object.fromEntries(Object.entries({
  "あ": "あさひ",
  "い": "いぬ",
  "う": "うみ",
  "え": "えんぴつ",
  "お": "おにぎり",
  "か": "かさ",
  "き": "きのこ",
  "く": "くつ",
  "け": "けーき",
  "こ": "こあら",
  "さ": "さかな",
  "し": "しまうま",
  "す": "すいか",
  "せ": "せみ",
  "そ": "そら",
  "た": "たいこ",
  "ち": "ちきゅう",
  "つ": "つき",
  "て": "てがみ",
  "と": "とけい",
  "な": "なす",
  "に": "にじ",
  "ぬ": "ぬいぐるみ",
  "ね": "ねこ",
  "の": "のりまき",
  "は": "はな",
  "ひ": "ひこうき",
  "ふ": "ふね",
  "へ": "へび",
  "ほ": "ほし",
  "ま": "まる",
  "み": "みかん",
  "む": "むし",
  "め": "めがね",
  "も": "もも",
  "や": "やま",
  "ゆ": "ゆき",
  "よ": "よる",
  "ら": "らっぱ",
  "り": "りす",
  "る": "るびー",
  "れ": "れもん",
  "ろ": "ろうそく",
  "わ": "わに",
  "を": "ほんをよむ",
  "ん": "きりん",
}).map(([letter, word]) => [toKatakana(letter), word]));

const pictureHints = Object.fromEntries(Object.entries({
  "あ": "🌅",
  "い": "🐶",
  "う": "🌊",
  "え": "✏️",
  "お": "🍙",
  "か": "☂️",
  "き": "🍄",
  "く": "👟",
  "け": "🍰",
  "こ": "🐨",
  "さ": "🐟",
  "し": "🦓",
  "す": "🍉",
  "せ": { src: "assets/cicada.jpg" },
  "そ": "🌤️",
  "た": "🥁",
  "ち": "🌍",
  "つ": "🌙",
  "て": "✉️",
  "と": "⏰",
  "な": "🍆",
  "に": "🌈",
  "ぬ": "🧸",
  "ね": "🐱",
  "の": { src: "assets/norimaki.jpg" },
  "は": "🌸",
  "ひ": "✈️",
  "ふ": "⛵",
  "へ": "🐍",
  "ほ": "⭐",
  "ま": "⭕",
  "み": "🍊",
  "む": "🐛",
  "め": "👓",
  "も": "🍑",
  "や": "⛰️",
  "ゆ": "❄️",
  "よ": "🌌",
  "ら": "🎺",
  "り": "🐿️",
  "る": "💎",
  "れ": "🍋",
  "ろ": "🕯️",
  "わ": "🐊",
  "を": "📚",
  "ん": { src: "assets/giraffe.jpg" },
}).map(([letter, hint]) => [toKatakana(letter), hint]));

const speechReadings = {
  "亜": "あ",
  "1": "い", "一": "い",
  "胃": "い", "井": "い", "位": "い",
  "鵜": "う", "卯": "う",
  "絵": "え", "江": "え",
  "尾": "お", "緒": "お",
  "蚊": "か", "可": "か", "課": "か",
  "木": "き", "気": "き", "黄": "き",
  "区": "く", "句": "く", "苦": "く",
  "毛": "け", "家": "け",
  "子": "こ", "個": "こ", "粉": "こ",
  "差": "さ", "佐": "さ",
  "氏": "し", "市": "し", "死": "し",
  "巣": "す", "酢": "す", "素": "す",
  "背": "せ", "瀬": "せ",
  "祖": "そ", "曽": "そ",
  "田": "た", "他": "た",
  "血": "ち", "地": "ち",
  "津": "つ", "都": "とつ",
  "手": "て",
  "戸": "と",
  "名": "な", "菜": "な",
  "7": "な", "七": "な",
  "二": "に", "荷": "に",
  "2": "に",
  "縫": "ぬ",
  "根": "ね", "音": "ね",
  "野": "の",
  "歯": "は", "葉": "は",
  "8": "は", "八": "は",
  "日": "ひ", "火": "ひ",
  "府": "ふ", "負": "ふ",
  "屁": "へ", "辺": "へ",
  "穂": "ほ", "帆": "ほ",
  "間": "ま", "真": "ま",
  "身": "み", "実": "み", "美": "み",
  "3": "み", "三": "み",
  "無": "む", "夢": "む",
  "目": "め", "芽": "め",
  "藻": "も",
  "矢": "や", "屋": "や",
  "湯": "ゆ", "油": "ゆ",
  "世": "よ", "夜": "よ",
  "4": "しよ", "四": "しよ",
  "等": "ら", "羅": "ら",
  "利": "り", "理": "り",
  "留": "る", "流": "る",
  "例": "れ", "礼": "れ",
  "炉": "ろ", "路": "ろ",
  "6": "ろ", "六": "ろ",
  "9": "く", "九": "く",
  "輪": "わ", "和": "わ",
  "を": "を",
  "ん": "ん",
};

const letterCard = document.getElementById("letterCard");
const pictureHint = document.getElementById("pictureHint");
const pictureEmoji = document.getElementById("pictureEmoji");
const pictureImage = document.getElementById("pictureImage");
const prompt = document.getElementById("prompt");
const feedback = document.getElementById("feedback");
const correctCount = document.getElementById("correctCount");
const goalCount = document.getElementById("goalCount");
const levelText = document.getElementById("levelText");
const listenModeButton = document.getElementById("listenModeButton");
const speechModeButton = document.getElementById("speechModeButton");
const matchModeButton = document.getElementById("matchModeButton");
const listenControls = document.getElementById("listenControls");
const speechControls = document.getElementById("speechControls");
const choiceGrid = document.getElementById("choiceGrid");
const replayButton = document.getElementById("replayButton");
const answerButton = document.getElementById("answerButton");
const nextButton = document.getElementById("nextButton");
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
const stayButton = document.getElementById("stayButton");
const heardBox = document.getElementById("heardBox");
const heardText = document.getElementById("heardText");

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let currentMode = null;
let currentLetter = "";
const readingProgress = { correct: 0, level: 1 };
const matchProgress = { correct: 0, level: 1 };
let progress = readingProgress;
let listening = false;
let letterQueue = [];
let answered = false;
let nextQuestionTimer;
let speechToken = 0;
let audioContext = null;
let answerSoundOutput = null;

function correctGoal() {
  return currentMode === "match" ? LESSON_CONFIG.matchRequiredCorrect : LESSON_CONFIG.requiredCorrect;
}

function updateProgress() {
  correctCount.textContent = progress.correct;
  goalCount.textContent = `/${correctGoal()}`;
  levelText.textContent = progress.level;
}

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "ja-JP";
  recognition.interimResults = true;
  recognition.maxAlternatives = 4;

  recognition.addEventListener("result", (event) => {
    const transcripts = [];
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      for (let j = 0; j < event.results[i].length; j += 1) {
        transcripts.push(event.results[i][j].transcript);
      }
    }
    handleTranscript(transcripts.join(" "));
  });

  recognition.addEventListener("error", () => {
    stopListening();
    heardText.textContent = "ききとれませんでした";
    if (currentMode === "speech") showFeedback("もういちど", "bad");
  });

  recognition.addEventListener("end", () => {
    stopListening();
  });
} else {
  answerButton.disabled = true;
}

function setMode(mode) {
  if (mode === currentMode || progress.correct >= correctGoal()) return;
  window.clearTimeout(nextQuestionTimer);
  stopPromptSpeech();
  currentMode = mode;
  progress = mode === "match" ? matchProgress : readingProgress;
  answered = false;
  if (recognition && listening) recognition.stop();

  listenModeButton.classList.toggle("active", mode === "listen");
  speechModeButton.classList.toggle("active", mode === "speech");
  matchModeButton.classList.toggle("active", mode === "match");
  listenControls.classList.toggle("hidden", mode === "speech");
  replayButton.classList.toggle("hidden", mode !== "listen");
  speechControls.classList.toggle("hidden", mode !== "speech");
  pictureHint.classList.toggle("hidden", mode !== "listen");
  heardBox.classList.toggle("hidden", mode !== "speech");
  updateProgress();
  heardText.textContent = "まだありません";
  pickLetter();
}

function pickLetter() {
  if (letterQueue.length === 0) {
    letterQueue = shuffleLetters();
  }
  currentLetter = letterQueue.pop();
  const matching = currentMode === "match";
  const hiragana = matching ? normalizeKana(currentLetter) : "";
  letterCard.textContent = matching ? hiragana : currentMode === "listen" ? "?" : currentLetter;
  prompt.textContent = matching ? `「${hiragana}」の カタカナを えらぼう` :
    currentMode === "listen" ? "よくきいてえらぼう" : "よんでみよう";
  updatePictureHint();
  showFeedback(" ", "");
  answered = false;

  if (currentMode !== "speech") renderChoices();
  if (currentMode === "listen") {
    const token = speechToken;
    window.setTimeout(() => {
      if (token === speechToken && !answered) speakCurrentLetter();
    }, LESSON_CONFIG.listenReplayDelayMs);
  }
}

function updatePictureHint() {
  const hint = pictureHints[currentLetter] || "🌟";
  if (typeof hint === "string") {
    pictureEmoji.textContent = hint;
    pictureEmoji.classList.remove("hidden");
    pictureImage.classList.add("hidden");
    pictureImage.removeAttribute("src");
    return;
  }
  pictureImage.src = hint.src;
  pictureImage.classList.remove("hidden");
  pictureEmoji.classList.add("hidden");
}

function renderChoices() {
  const choices = buildChoices(currentLetter, progress.level);
  choiceGrid.innerHTML = "";
  for (const choice of choices) {
    const button = document.createElement("button");
    button.className = "choice-button";
    button.type = "button";
    button.textContent = choice;
    button.addEventListener("click", () => checkChoice(choice, button));
    choiceGrid.appendChild(button);
  }
}

function buildChoices(answer, currentLevel) {
  const similar = getSimilarLetters(answer);
  const similarCount = Math.min(similar.length, Math.max(0, currentLevel - 1));
  const picked = new Set([answer]);

  for (const item of shuffleArray(similar)) {
    if (picked.size >= similarCount + 1) break;
    picked.add(item);
  }

  const distant = letters.filter((letter) => !picked.has(letter) && !similar.includes(letter));
  for (const item of shuffleArray(distant)) {
    if (picked.size >= 5) break;
    picked.add(item);
  }

  for (const item of shuffleArray(letters)) {
    if (picked.size >= 5) break;
    picked.add(item);
  }

  return shuffleArray(Array.from(picked));
}

function getSimilarLetters(letter) {
  const group = similarGroups.find((items) => items.includes(letter));
  if (!group) return [];
  return group.filter((item) => item !== letter && letters.includes(item));
}

function checkChoice(choice, button) {
  if (answered) return;
  prepareAudio();
  answered = true;
  const isCorrect = choice === currentLetter;
  if (currentMode === "listen") letterCard.textContent = currentLetter;
  button.classList.add(isCorrect ? "correct" : "wrong");
  if (currentMode === "match" && !isCorrect) {
    playAnswerSound(false);
    showFeedback("もういちど えらぼう！", "bad");
    nextQuestionTimer = window.setTimeout(() => {
      button.classList.remove("wrong");
      answered = false;
    }, LESSON_CONFIG.nextLetterDelayMs);
    return;
  }
  finishQuestion(isCorrect);
}

function speakCurrentLetter() {
  if (!("speechSynthesis" in window) || !currentLetter || currentMode !== "listen") return;
  stopPromptSpeech();
  const token = speechToken;
  const parts = buildListenPromptParts(currentLetter);
  speakPromptPart(parts, 0, token);
}

function buildListenPromptParts(letter) {
  const cue = listenWords[letter] || letter;
  return [`${cue}の`, letter, "をえらんでね"];
}

function speakPromptPart(parts, index, token) {
  if (token !== speechToken || currentMode !== "listen" || index >= parts.length) return;
  const utterance = new SpeechSynthesisUtterance(parts[index]);
  utterance.lang = "ja-JP";
  utterance.rate = index === 1 ? 0.62 : 0.72;
  utterance.pitch = 1.12;
  utterance.onend = () => {
    const pause = index === 0 ? 380 : 240;
    window.setTimeout(() => speakPromptPart(parts, index + 1, token), pause);
  };
  window.speechSynthesis.speak(utterance);
}

function stopPromptSpeech() {
  speechToken += 1;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

function shuffleLetters() {
  return shuffleArray(letters);
}

function shuffleArray(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = current;
  }
  return shuffled;
}

function startListening() {
  if (!recognition || listening || progress.correct >= correctGoal()) return;
  prepareAudio();
  listening = true;
  answered = false;
  answerButton.disabled = true;
  answerButton.textContent = "きいてるよ";
  showFeedback("どうぞ", "");
  try {
    recognition.start();
  } catch {
    stopListening();
  }
}

function stopListening() {
  listening = false;
  answerButton.disabled = false;
  answerButton.textContent = "こたえる";
}

function checkAnswer(transcript) {
  if (answered) return;
  answered = true;
  if (recognition && listening) {
    recognition.stop();
  }
  const firstReading = getFirstReadingCandidates(transcript);
  finishQuestion(firstReading.includes(normalizeKana(currentLetter)));
}

function finishQuestion(isCorrect) {
  stopPromptSpeech();
  playAnswerSound(isCorrect);
  if (isCorrect) {
    progress.correct += 1;
    progress.level = Math.min(LESSON_CONFIG.maxLevel, progress.level + 1);
    updateProgress();
    showFeedback("せいかい！", "good");
    if (progress.correct >= correctGoal()) {
      nextQuestionTimer = window.setTimeout(showComplete, LESSON_CONFIG.nextLetterDelayMs);
      return;
    }
  } else {
    progress.level = Math.max(1, progress.level - 1);
    updateProgress();
    showFeedback("ざんねん！", "bad");
  }

  nextQuestionTimer = window.setTimeout(pickLetter, LESSON_CONFIG.nextLetterDelayMs);
}

function prepareAudio() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!audioContext) audioContext = new AudioCtx();
  if (!answerSoundOutput) {
    answerSoundOutput = audioContext.createGain();
    answerSoundOutput.gain.setValueAtTime(0.82, audioContext.currentTime);
    answerSoundOutput.connect(audioContext.destination);
  }
  if (audioContext.state === "suspended") audioContext.resume();
}

function playAnswerSound(isCorrect) {
  if (!audioContext) return;
  if (audioContext.state === "suspended") audioContext.resume();
  if (isCorrect) {
    playToneSequence([880, 1175], 0.2, 0.34, "sine");
  } else {
    playToneSequence([150, 110], 0.22, 0.36, "sawtooth");
  }
}

function playToneSequence(frequencies, step, volume, type) {
  const start = audioContext.currentTime + 0.01;
  frequencies.forEach((frequency, index) => {
    const toneStart = start + index * step;
    const oscillator = audioContext.createOscillator();
    const subOscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    subOscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency, toneStart);
    subOscillator.frequency.setValueAtTime(frequency * 0.5, toneStart);
    gain.gain.setValueAtTime(0.0001, toneStart);
    gain.gain.exponentialRampToValueAtTime(volume, toneStart + 0.012);
    gain.gain.setValueAtTime(volume, toneStart + step * 0.56);
    gain.gain.exponentialRampToValueAtTime(0.0001, toneStart + step * 0.96);
    oscillator.connect(gain);
    subOscillator.connect(gain);
    gain.connect(answerSoundOutput || audioContext.destination);
    oscillator.start(toneStart);
    subOscillator.start(toneStart);
    oscillator.stop(toneStart + step * 1.02);
    subOscillator.stop(toneStart + step * 1.02);
  });
}

function handleTranscript(transcript) {
  const heard = transcript.trim();
  if (!heard || answered || currentMode !== "speech" || !listening) return;
  heardText.textContent = heard;
  checkAnswer(heard);
}

function normalizeKana(text) {
  return text
    .normalize("NFKC")
    .replace(/[\u30a1-\u30f6]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(/[^\u3041-\u3096]/g, "");
}

function getFirstReadingCandidates(text) {
  const normalizedText = text.normalize("NFKC");
  for (const char of normalizedText) {
    const reading = getCharReading(char);
    if (reading) return reading;
  }
  return "";
}

function getCharReading(char) {
  const kana = normalizeKana(char);
  return kana || speechReadings[char] || "";
}

function showFeedback(text, type) {
  feedback.textContent = text;
  feedback.className = type ? `feedback ${type}` : "feedback";
}

function showComplete() {
  issueRewardToken();
  window.location.replace("game-menu.html");
}

function resetLesson() {
  window.clearTimeout(nextQuestionTimer);
  progress.correct = 0;
  progress.level = 1;
  letterQueue = [];
  updateProgress();
  heardText.textContent = "まだありません";
  completePanel.classList.add("hidden");
  clearRewardToken();
  pickLetter();
}

listenModeButton.addEventListener("click", () => setMode("listen"));
speechModeButton.addEventListener("click", () => setMode("speech"));
matchModeButton.addEventListener("click", () => setMode("match"));
replayButton.addEventListener("click", speakCurrentLetter);
answerButton.addEventListener("click", startListening);
nextButton.addEventListener("click", () => {
  if (answered) return;
  pickLetter();
});
playBlackHoleButton.addEventListener("click", () => {
  if (grantMiniGameAccess(BLACK_HOLE_GAME_ID)) {
    window.location.replace("index.html");
  }
});
playKingfisherButton.addEventListener("click", () => {
  if (grantMiniGameAccess(KINGFISHER_GAME_ID)) {
    window.location.replace("kingfisher.html");
  }
});
playTetrisButton.addEventListener("click", () => {
  if (grantMiniGameAccess(TETRIS_GAME_ID)) {
    window.location.replace("tetris.html");
  }
});
playButterflyButton.addEventListener("click", () => {
  if (grantMiniGameAccess(BUTTERFLY_GAME_ID)) {
    window.location.replace("butterfly.html");
  }
});
playMeteorButton.addEventListener("click", () => {
  if (grantMiniGameAccess(METEOR_GAME_ID)) {
    window.location.replace("meteor.html");
  }
});
playRaceButton.addEventListener("click", () => {
  if (grantMiniGameAccess(RACE_GAME_ID)) {
    window.location.replace("race.html");
  }
});
playGemButton.addEventListener("click", () => {
  if (grantMiniGameAccess(GEM_GAME_ID)) {
    window.location.replace("gem.html");
  }
});
playPillbugButton.addEventListener("click", () => {
  if (grantMiniGameAccess(PILLBUG_GAME_ID)) {
    window.location.replace("pillbug.html");
  }
});
playDangoShotButton.addEventListener("click", () => {
  if (grantMiniGameAccess(DANGO_SHOT_GAME_ID)) {
    window.location.replace("dango-shot.html");
  }
});
playPlanetCatchButton.addEventListener("click", () => {
  if (grantMiniGameAccess(PLANET_CATCH_GAME_ID)) {
    window.location.replace("planet-catch.html");
  }
});
playShootingStarButton.addEventListener("click", () => {
  if (grantMiniGameAccess(SHOOTING_STAR_GAME_ID)) window.location.replace("shooting-star.html");
});
playFrogJumpButton.addEventListener("click", () => {
  if (grantMiniGameAccess(FROG_JUMP_GAME_ID)) window.location.replace("frog-jump.html");
});
playFruitRushButton.addEventListener("click", () => {
  if (grantMiniGameAccess(FRUIT_RUSH_GAME_ID)) window.location.replace("fruit-rush/");
});
playSpaceBlasterButton.addEventListener("click", () => {
  if (grantMiniGameAccess(SPACE_BLASTER_GAME_ID)) window.location.replace("space-blaster/");
});
playKaijuDefenseButton.addEventListener("click", () => {
  if (grantMiniGameAccess(KAIJU_DEFENSE_GAME_ID)) window.location.replace("kaiju-defense/");
});
stayButton.addEventListener("click", resetLesson);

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


setMode(LESSON_CONFIG.defaultMode);

window.addEventListener("pageshow", enforceRewardTokenOnRestore);
