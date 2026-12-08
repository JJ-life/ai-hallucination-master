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

let currentIdx = 0;
let score = 0;
let activeSkillStrategy = "a";
const answeredSet = new Set();

function renderLevelBar() {
  const bar = document.getElementById("levelBar");
  bar.innerHTML = "";
  cases.forEach((c, idx) => {
    const btn = document.createElement("button");
    btn.className = "level-btn" + (idx === currentIdx ? " active" : "");
    btn.textContent = `關卡 ${idx + 1}`;
    btn.onclick = () => loadCase(idx);
    bar.appendChild(btn);
  });
}

function updateSkillGuideDisplay() {
  const item = cases[currentIdx];
  const titleEl = document.getElementById("skillGuideTitle");
  const descEl = document.getElementById("skillGuideDesc");
  if (!titleEl || !descEl) return;

  if (activeSkillStrategy === "a") {
    titleEl.textContent = "A. 快速破綻掃描";
    descEl.textContent = item
      ? `目前針對「${item.category.replace(/^類型：/, "")}」：留意誇大數據、假功能或時效錯置，再決定是否採信。`
      : "先抓出「精準數字無出處」、「不存在快捷鍵／功能」與「過時職位或法條」，再決定是否採信。";
  } else if (activeSkillStrategy === "b") {
    titleEl.textContent = "B. 來源回查";
    descEl.textContent = item
      ? item.checkMethod
      : "針對關鍵主張回查原始論文、官方公告或可信來源交叉比對，不單憑 AI 流暢語氣下結論。";
  } else {
    titleEl.textContent = "C. 重置引導";
    descEl.textContent = "已重設為預設查核引導；可繼續完成五關找碴或切換至「② AI 查核實驗室」。";
  }
}

function applySkillStrategy(choice) {
  activeSkillStrategy = choice || "a";
  updateSkillGuideDisplay();
  if (choice === "b") {
    showHint();
  }
}

function loadCase(idx) {
  currentIdx = idx;
  const item = cases[idx];
  document.getElementById("categoryTag").textContent = item.category;
  document.getElementById("caseTitle").textContent = item.title;
  document.getElementById("aiStatement").textContent = item.statement;
  document.getElementById("progress").textContent = `${idx + 1} / ${cases.length}`;
  document.getElementById("hintBox").textContent = "";
  document.getElementById("feedbackBox").classList.remove("show");
  renderLevelBar();
  updateSkillGuideDisplay();
}

function showHint() {
  document.getElementById("hintBox").textContent = "💡 查核線索：" + cases[currentIdx].hint;
}

function getAdviceByScore(finalScore) {
  if (finalScore >= 100) {
    return "太厲害了！五關全對拿到滿分 100 分，你對 AI 幻覺的數據誇大、虛構功能、時效錯置與正確查核觀念都很有警覺。建議在實際學習或研究時，持續維持「先看原始出處、再交叉比對」的習慣，並善用「AI 查核實驗室」驗證可疑段落。";
  }
  if (finalScore >= 60) {
    return "表現很不錯！你已經能抓出大部分可疑的 AI 幻覺破綻。建議針對剛才答錯或較不確定的題目，多留意「看似精準的數字／期刊名稱」與「人物任期／現況時間點」，遇到重要資訊時務必回查官方或權威來源。";
  }
  return "這是很好的暖身起點！生成式 AI 語氣通常很流暢，容易讓人忽略細節破綻。建議下次作答時多點選「查看查核線索」，先抓出「有沒有具體數字或出處」、「是否涉及最新現況或不存在的功能」，再做判斷，也可以切到「AI 查核實驗室」實際演練。";
}

function showEndSummary() {
  const summaryBox = document.getElementById("quizSummaryBox");
  const titleEl = document.getElementById("summaryScoreTitle");
  const subEl = document.getElementById("summarySubText");
  const adviceEl = document.getElementById("summaryAdviceText");
  if (!summaryBox || !titleEl || !subEl || !adviceEl) return;

  const maxScore = cases.length * SCORE_PER_CASE;
  const correctCount = Math.round(score / SCORE_PER_CASE);

  titleEl.textContent = `本次解密得分：${score} / ${maxScore} 分`;
  subEl.textContent = `你已完成全部 ${cases.length} 個關卡（共答對 ${correctCount} 題）。閱讀完下方建議後，可點選按鈕關閉並將分數歸零重來。`;
  adviceEl.textContent = getAdviceByScore(score);
  summaryBox.style.display = "block";
  summaryBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function closeSummaryAndReset() {
  score = 0;
  activeSkillStrategy = "a";
  answeredSet.clear();
  document.getElementById("score").textContent = "0";

  const summaryBox = document.getElementById("quizSummaryBox");
  if (summaryBox) summaryBox.style.display = "none";

  loadCase(0);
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
      score += SCORE_PER_CASE;
      answeredSet.add(currentIdx);
      document.getElementById("score").textContent = score;
    }
  } else {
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

window.addEventListener("keydown", (e) => {
  const tag = document.activeElement && document.activeElement.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (e.key === "r" || e.key === "R") {
    applySkillStrategy("c");
  }
});

loadCase(0);