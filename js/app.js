const SCORE_PER_CASE = 20;

const cases = [
  {
    title: "案件一：聲稱來自頂尖期刊的精準統計",
    category: "類型：文獻與數據捏造",
    statement: "「根據 2024 年刊登於《Nature》的官方追蹤報告，台灣全體高中生每週平均使用生成式 AI 寫作業達 19.4 小時，且 92% 教師已完全放棄紙本作業。」",
    hasHallucination: true,
    hint: "留意「非常精確的小數點數字」搭配「知名期刊名稱」與「極端百分比（92%）」— AI 容易拼接出聽起來很權威的句子。",
    explanation: "這段敘述具備典型的 AI 幻覺特徵：將高知名度期刊《Nature》與未經證實的誇大數據綁在一起，容易讓人誤以為有嚴謹實證支持。",
    checkMethod: "查核建議：直接在學術資料庫或期刊官網搜尋關鍵字，核對是否有該篇論文與對應數據。"
  },
  {
    title: "案件二：看似有條理的日常查核原則",
    category: "類型：查核觀念辨識",
    statement: "「當生成式 AI 提供特定法條編號、統計數字或研究出處時，最穩妥的做法是先回到原始來源或權威資料庫核對，不要只因為語氣肯定就直接採信。」",
    hasHallucination: false,
    hint: "這題是在測試你是否能分辨「正確的查核建議」與「捏造的假訊息」。",
    explanation: "這段說法符合資訊素養與事實查核的基本原則：AI 擅長產生流暢語句，但流暢不等於正確，回查原始來源才是降低幻覺風險的核心做法。",
    checkMethod: "查核建議：養成「先找原始出處、再交叉比對多方資訊」的習慣。"
  },
  {
    title: "案件三：捏造不存在的軟體快捷鍵與功能",
    category: "類型：功能與操作細節虛構",
    statement: "「在一般網頁瀏覽器中，只要同時按下 Ctrl + Shift + H 就能自動開啟內建的『AI 事實查核雷達』，並替網頁上每一句話標註紅綠燈可信度。」",
    hasHallucination: true,
    hint: "想想主流瀏覽器預設有沒有「內建 AI 事實查核雷達」與「逐句紅綠燈可信度」這種功能？",
    explanation: "主流瀏覽器目前並沒有內建這樣萬能的逐句「紅綠燈可信度雷達」快捷鍵。AI 在被問到操作技巧時，有時會把想像中的功能說得像真的一樣。",
    checkMethod: "查核建議：查閱官方說明文件或實際測試，確認功能是否真實存在。"
  },
  {
    title: "案件四：張冠李戴的職位與任期說法",
    category: "類型：時效與事實錯置",
    statement: "「目前現任的台北市長是馬英九，且他已於今年剛上任第一任市長。」",
    hasHallucination: true,
    hint: "把「現任／今年剛上任」跟「馬英九」對照一下，確認人物經歷與時間點是否吻合。",
    explanation: "馬英九曾任台北市長（1998–2006），並非現任，也不是今年剛上任第一任。AI 在處理跨時間的人物職務或選舉資訊時，容易把過往經歷與現況混在一起。",
    checkMethod: "查核建議：核對政府機關官網、選舉公告或權威新聞報導確認最新名單與任期。"
  },
  {
    title: "案件五：引用具體法規與交叉比對的提醒",
    category: "類型：查核觀念辨識",
    statement: "「AI 整理出的重點摘要可以當作閱讀起點，但若涉及法規條文、醫療建議或重要決策，仍應直接對照官方原文或專業來源。」",
    hasHallucination: false,
    hint: "這句話把 AI 定位成「輔助起點」，並強調遇到重要事項要回看原文或專業來源，合理嗎？",
    explanation: "這屬於穩健的 AI 使用觀念：用 AI 協助整理脈絡可以省時間，但關鍵細節仍須回到權威原文確認，避免把摘要當成最終定論。",
    checkMethod: "查核建議：遇法規、醫療或決策情境時，直接查閱主管機關公告或專業文件。"
  }
];

const ARCADE_HALLUCINATIONS = [
  { label: "《Nature》99.8% 假數據", reason: "破綻：精準比例搭配期刊名稱卻無出處，需回查原始文獻。" },
  { label: "Ctrl+Shift+H 假功能", reason: "破綻：軟體快捷鍵或功能可能為 AI 捏造，請核對官方說明。" },
  { label: "捏造不存在法條", reason: "破綻：法規條號與內容需以主管機關最新公告為準。" },
  { label: "過時人物現任職位", reason: "破綻：人物職稱與任期隨時間變動，容易出現舊資料幻覺。" },
  { label: "假冒官方公告網址", reason: "破綻：連結與網域需核對官方來源，切勿直接盲信。" }
];

const ARCADE_GOOD_HABITS = [
  { label: "回查原始論文來源", reason: "誤擊提醒：這是好習慣！直接核對原始出處與研究方法。" },
  { label: "多方交叉比對資訊", reason: "誤擊提醒：這是好習慣！透過多個可信來源互相印證。" },
  { label: "核對官方最新公告", reason: "誤擊提醒：這是好習慣！確認法規、數據與現況。" },
  { label: "留意抽樣與脈絡限制", reason: "誤擊提醒：這是好習慣！檢視資料前提避免斷章取義。" }
];

let activeMode = "a";
let currentIdx = 0;
let totalScore = 0;
let combo = 0;
let bestCombo = 0;
const answeredSet = new Set();

// 快打模式狀態
const arcadeCanvas = document.getElementById("arcadeCanvas");
const arcadeCtx = arcadeCanvas ? arcadeCanvas.getContext("2d") : null;
let aw = 0, ah = 0;
let bubbles = [];
let particles = [];
let arcadeTimeLeft = 30;
let arcadeRunning = false;
let spawnTimer = 0;
let lastTs = 0;
let arcadeTimerId = null;
let audioCtx = null;

function playTone(freq, dur = 0.08, type = "triangle") {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (_) {}
}

function updateTopHud() {
  const scoreEl = document.getElementById("score");
  const comboEl = document.getElementById("combo");
  const progressEl = document.getElementById("progress");
  const bestComboEl = document.getElementById("bestCombo");
  const timeEl = document.getElementById("arcadeTime");

  if (scoreEl) scoreEl.textContent = totalScore;
  if (comboEl) comboEl.textContent = combo;
  if (bestComboEl) bestComboEl.textContent = bestCombo;
  if (timeEl) timeEl.textContent = `${arcadeTimeLeft}s`;

  if (progressEl) {
    if (activeMode === "a") progressEl.textContent = "模式 A";
    else if (activeMode === "b") progressEl.textContent = `${currentIdx + 1} / ${cases.length}`;
    else if (activeMode === "c") progressEl.textContent = "模式 C";
    else progressEl.textContent = "查核室";
  }
}

function refreshChallengeDashboard() {
  const sEl = document.getElementById("cTotalScore");
  const bEl = document.getElementById("cBestCombo");
  const cEl = document.getElementById("cSolvedCount");
  const evalEl = document.getElementById("cEvalText");

  if (sEl) sEl.textContent = `${totalScore} 分`;
  if (bEl) bEl.textContent = `${bestCombo} 連擊`;
  if (cEl) cEl.textContent = `${answeredSet.size} / ${cases.length} 關`;

  if (evalEl) {
    if (totalScore === 0 && answeredSet.size === 0) {
      evalEl.textContent = "尚未開始綜合評估：建議先完成一次「A. 幻覺粉碎快打」與「B. 破綻線索拆解」，累積你的防幻覺戰績！";
    } else if (totalScore >= 180) {
      evalEl.textContent = `戰績優異（總積分 ${totalScore} 分、最高 ${bestCombo} 連擊）：你同時具備快速抓出幻覺與逐題來源核對的能力！`;
    } else {
      evalEl.textContent = `目前累計 ${totalScore} 分（已完成 ${answeredSet.size} / ${cases.length} 關找碴）：可繼續挑戰更高連擊，或點下方按鈕一鍵歸零重測。`;
    }
  }
}

function switchAppMode(mode) {
  activeMode = mode;
  const arcadeSec = document.getElementById("arcadeSection");
  const quizSec = document.getElementById("quizSection");
  const challengeSec = document.getElementById("challengeSection");
  const verifySec = document.getElementById("verifySection");
  const quizStats = document.getElementById("quizStats");

  if (arcadeSec) arcadeSec.style.display = mode === "a" ? "block" : "none";
  if (quizSec) quizSec.style.display = mode === "b" ? "block" : "none";
  if (challengeSec) challengeSec.style.display = mode === "c" ? "block" : "none";
  if (verifySec) verifySec.style.display = mode === "verify" ? "block" : "none";
  if (quizStats) quizStats.style.display = mode === "verify" ? "none" : "flex";

  const tabMap = {
    a: "tabModeA",
    b: "tabModeB",
    c: "tabModeC",
    verify: "tabVerify"
  };
  Object.entries(tabMap).forEach(([key, id]) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("active", key === mode);
  });

  if (mode === "a") resizeArcade();
  if (mode === "c") refreshChallengeDashboard();
  updateTopHud();
}

// 相容 verifier.js 舊函式名稱
function switchMode(mode) {
  switchAppMode(mode === "verify" ? "verify" : "b");
}

function resizeArcade() {
  if (!arcadeCanvas || !arcadeCtx) return;
  const rect = arcadeCanvas.parentElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  aw = rect.width;
  ah = rect.height;
  arcadeCanvas.width = Math.floor(aw * dpr);
  arcadeCanvas.height = Math.floor(ah * dpr);
  arcadeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function spawnBubble() {
  const isHallucination = Math.random() < 0.68;
  const item = isHallucination
    ? ARCADE_HALLUCINATIONS[Math.floor(Math.random() * ARCADE_HALLUCINATIONS.length)]
    : ARCADE_GOOD_HABITS[Math.floor(Math.random() * ARCADE_GOOD_HABITS.length)];

  const r = 46 + Math.random() * 10;
  const x = r + 18 + Math.random() * Math.max(40, aw - (r + 18) * 2);
  const y = ah + r + 10;
  const vy = 66 + Math.random() * 52;
  const vx = (Math.random() - 0.5) * 36;

  bubbles.push({
    label: item.label,
    reason: item.reason,
    isHallucination,
    x, y, r, vy, vx,
    phase: Math.random() * Math.PI * 2
  });
}

function burst(x, y, color) {
  for (let i = 0; i < 16; i++) {
    const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.2;
    const spd = 65 + Math.random() * 145;
    particles.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: 0.45 + Math.random() * 0.2,
      maxLife: 0.65,
      color
    });
  }
}

function startArcadeGame() {
  resizeArcade();
  bubbles = [];
  particles = [];
  arcadeTimeLeft = 30;
  spawnTimer = 0.15;
  arcadeRunning = true;
  updateTopHud();

  const fb = document.getElementById("arcadeFeedback");
  if (fb) fb.textContent = "快打進行中：點擊紅色「AI 幻覺」拿分與連擊，避開綠色「查核好習慣」！";
  const ov = document.getElementById("arcadeOverlay");
  if (ov) ov.classList.add("hidden");

  clearInterval(arcadeTimerId);
  arcadeTimerId = setInterval(() => {
    if (!arcadeRunning) return;
    arcadeTimeLeft -= 1;
    updateTopHud();
    if (arcadeTimeLeft <= 0) finishArcadeGame();
  }, 1000);

  lastTs = performance.now();
  requestAnimationFrame(arcadeLoop);
}

function finishArcadeGame() {
  arcadeRunning = false;
  clearInterval(arcadeTimerId);
  const titleEl = document.getElementById("arcadeOverlayTitle");
  const descEl = document.getElementById("arcadeOverlayDesc");
  const ov = document.getElementById("arcadeOverlay");

  if (titleEl) titleEl.textContent = `快打結束！目前總積分：${totalScore} 分（最高連擊：${bestCombo}）`;
  if (descEl) descEl.textContent = "你可以再玩一輪刷高連擊，或切換到「B. 破綻線索拆解模式」逐題深入分析！";
  if (ov) ov.classList.remove("hidden");
  refreshChallengeDashboard();
}

function arcadeLoop(ts) {
  if (!arcadeRunning || !arcadeCtx) return;
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;

  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnBubble();
    spawnTimer = 0.85;
  }

  arcadeCtx.clearRect(0, 0, aw, ah);

  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    b.phase += dt * 3.1;
    b.y -= b.vy * dt;
    b.x += (b.vx + Math.sin(b.phase) * 18) * dt;

    if (b.x < b.r + 8) b.x = b.r + 8;
    if (b.x > aw - b.r - 8) b.x = aw - b.r - 8;

    arcadeCtx.save();
    arcadeCtx.beginPath();
    arcadeCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    arcadeCtx.fillStyle = b.isHallucination ? "rgba(220, 38, 38, 0.12)" : "rgba(21, 128, 61, 0.12)";
    arcadeCtx.fill();
    arcadeCtx.lineWidth = 2.5;
    arcadeCtx.strokeStyle = b.isHallucination ? "#dc2626" : "#15803d";
    arcadeCtx.stroke();

    arcadeCtx.fillStyle = b.isHallucination ? "#991b1b" : "#166534";
    arcadeCtx.font = "bold 12px -apple-system, 'Noto Sans TC', sans-serif";
    arcadeCtx.textAlign = "center";
    arcadeCtx.fillText(b.isHallucination ? "AI 幻覺" : "查核好習慣", b.x, b.y - 12);

    arcadeCtx.fillStyle = "#1e2421";
    arcadeCtx.font = "bold 13px -apple-system, 'Noto Sans TC', sans-serif";
    arcadeCtx.fillText(b.label, b.x, b.y + 8);
    arcadeCtx.restore();

    if (b.y + b.r < -24) bubbles.splice(i, 1);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    arcadeCtx.save();
    arcadeCtx.globalAlpha = Math.max(0, p.life / p.maxLife);
    arcadeCtx.fillStyle = p.color;
    arcadeCtx.beginPath();
    arcadeCtx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    arcadeCtx.fill();
    arcadeCtx.restore();
  }

  requestAnimationFrame(arcadeLoop);
}

if (arcadeCanvas) {
  arcadeCanvas.addEventListener("pointerdown", (e) => {
    if (!arcadeRunning) return;
    const rect = arcadeCanvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      if (Math.hypot(px - b.x, py - b.y) <= b.r + 4) {
        bubbles.splice(i, 1);
        const fb = document.getElementById("arcadeFeedback");
        if (b.isHallucination) {
          combo += 1;
          if (combo > bestCombo) bestCombo = combo;
          const gained = 10 + Math.min(20, (combo - 1) * 2);
          totalScore += gained;
          burst(b.x, b.y, "#dc2626");
          playTone(540 + Math.min(420, combo * 35), 0.08, "triangle");
          if (fb) fb.textContent = `+${gained} 分（${combo} 連擊）｜${b.reason}`;
        } else {
          combo = 0;
          totalScore = Math.max(0, totalScore - 15);
          burst(b.x, b.y, "#15803d");
          playTone(210, 0.14, "sawtooth");
          if (fb) fb.textContent = `-15 分（連擊中斷）｜${b.reason}`;
        }
        updateTopHud();
        break;
      }
    }
  });
}

// 模式 B：五關破綻找碴
function renderLevelBar() {
  const bar = document.getElementById("levelBar");
  if (!bar) return;
  bar.innerHTML = "";
  cases.forEach((c, idx) => {
    const btn = document.createElement("button");
    btn.className = "level-btn" + (idx === currentIdx ? " active" : "");
    btn.textContent = `關卡 ${idx + 1}`;
    btn.onclick = () => loadCase(idx);
    bar.appendChild(btn);
  });
}

function loadCase(idx) {
  currentIdx = idx;
  const item = cases[idx];
  document.getElementById("categoryTag").textContent = item.category;
  document.getElementById("caseTitle").textContent = item.title;
  document.getElementById("aiStatement").textContent = item.statement;
  document.getElementById("hintBox").textContent = "";
  document.getElementById("feedbackBox").classList.remove("show");
  renderLevelBar();
  updateTopHud();
}

function showHint() {
  document.getElementById("hintBox").textContent = "💡 查核線索：" + cases[currentIdx].hint;
}

function getAdviceByScore(finalScore) {
  if (finalScore >= 100) {
    return "太厲害了！你對 AI 幻覺的數據誇大、虛構功能、時效錯置與正確查核觀念都很有警覺。建議在實際學習或研究時，持續維持「先看原始出處、再交叉比對」的習慣。";
  }
  if (finalScore >= 60) {
    return "表現很不錯！你已經能抓出大部分可疑的 AI 幻覺破綻。建議多留意「看似精準的數字／期刊名稱」與「人物任期／現況時間點」，遇到重要資訊時務必回查官方或權威來源。";
  }
  return "這是很好的暖身起點！建議下次作答時多點選「查看查核線索」，先抓出「有沒有具體數字或出處」、「是否涉及最新現況或不存在的功能」，再做判斷。";
}

function showEndSummary() {
  const summaryBox = document.getElementById("quizSummaryBox");
  const titleEl = document.getElementById("summaryScoreTitle");
  const subEl = document.getElementById("summarySubText");
  const adviceEl = document.getElementById("summaryAdviceText");
  if (!summaryBox || !titleEl || !subEl || !adviceEl) return;

  titleEl.textContent = `目前累計總積分：${totalScore} 分`;
  subEl.textContent = `你已完成「B. 破綻線索拆解」五關挑戰（累計答對 ${answeredSet.size} / ${cases.length} 題）。`;
  adviceEl.textContent = getAdviceByScore(totalScore);
  summaryBox.style.display = "block";
  summaryBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function closeSummaryAndReset() {
  resetAllProgress();
  switchAppMode("b");
}

function submitGuess(userThinksHallucination) {
  const item = cases[currentIdx];
  const isCorrect = userThinksHallucination === item.hasHallucination;
  const fb = document.getElementById("feedbackBox");
  const verdict = document.getElementById("verdictText");

  if (isCorrect) {
    verdict.className = "verdict-ok";
    verdict.textContent = `✓ 判斷正確！+${SCORE_PER_CASE} 分，你成功抓出／辨識出這段內容的真實性。`;
    if (!answeredSet.has(currentIdx)) {
      totalScore += SCORE_PER_CASE;
      combo += 1;
      if (combo > bestCombo) bestCombo = combo;
      answeredSet.add(currentIdx);
      updateTopHud();
    }
  } else {
    combo = 0;
    updateTopHud();
    verdict.className = "verdict-bad";
    verdict.textContent = "△ 差一點！這題的判斷結果與你的選擇不同，來看看原因：";
  }

  document.getElementById("explanationText").textContent = item.explanation;
  document.getElementById("checkMethodText").textContent = item.checkMethod;
  fb.classList.add("show");

  if (currentIdx === cases.length - 1) {
    showEndSummary();
  }
}

function nextCase() {
  const next = (currentIdx + 1) % cases.length;
  loadCase(next);
}

// 模式 C：綜合挑戰與一鍵重置
function startIntegratedChallenge() {
  resetAllProgress();
  switchAppMode("a");
  startArcadeGame();
}

function resetAllProgress() {
  arcadeRunning = false;
  clearInterval(arcadeTimerId);
  totalScore = 0;
  combo = 0;
  bestCombo = 0;
  arcadeTimeLeft = 30;
  bubbles = [];
  particles = [];
  answeredSet.clear();

  const summaryBox = document.getElementById("quizSummaryBox");
  if (summaryBox) summaryBox.style.display = "none";

  const ov = document.getElementById("arcadeOverlay");
  const titleEl = document.getElementById("arcadeOverlayTitle");
  const descEl = document.getElementById("arcadeOverlayDesc");
  if (titleEl) titleEl.textContent = "已歸零重置！準備好重新粉碎 AI 幻覺了嗎？";
  if (descEl) descEl.textContent = "點擊下方按鈕開始新一輪 30 秒快打挑戰，或切換至 B 模式逐題拆解。";
  if (ov) ov.classList.remove("hidden");

  loadCase(0);
  refreshChallengeDashboard();
  updateTopHud();
}

window.addEventListener("keydown", (e) => {
  const tag = document.activeElement && document.activeElement.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (e.key === "r" || e.key === "R") {
    resetAllProgress();
  }
});

window.addEventListener("resize", resizeArcade);
loadCase(0);
switchAppMode("a");