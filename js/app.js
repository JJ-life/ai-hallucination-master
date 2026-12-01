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
  }
];

let currentIdx = 0;
let score = 0;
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
}

function showHint() {
  document.getElementById("hintBox").textContent = "💡 查核線索：" + cases[currentIdx].hint;
}

function submitGuess(userThinksHallucination) {
  const item = cases[currentIdx];
  const isCorrect = userThinksHallucination === item.hasHallucination;
  const fb = document.getElementById("feedbackBox");
  const verdict = document.getElementById("verdictText");

  if (isCorrect) {
    verdict.className = "verdict-ok";
    verdict.textContent = "✓ 判斷正確！你成功抓出／辨識出這段內容的真實性。";
    if (!answeredSet.has(currentIdx)) {
      score += 100;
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
}

function nextCase() {
  const next = (currentIdx + 1) % cases.length;
  loadCase(next);
}

loadCase(0);