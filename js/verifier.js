const DEMO_SAMPLES = [
  {
    label: "示範 1：假期刊數據",
    content:
      "根據 2025 年刊登於《Nature》的官方追蹤報告，台灣全體高中生每週平均使用生成式 AI 寫作業達 19.4 小時，且 92% 教師已完全放棄紙本作業，教育部也已正式公告全面取消紙本考試。"
  },
  {
    label: "示範 2：正確查核觀念",
    content:
      "當生成式 AI 提供特定法條編號、統計數字或研究出處時，建議先回到原始來源或權威資料庫核對，並交叉比對多方資訊，避免只因語氣肯定就直接採信。"
  }
];

function syncSkillForVerify(titleText, descText) {
  const titleEl = document.getElementById("skillGuideTitle");
  const descEl = document.getElementById("skillGuideDesc");
  if (titleEl && titleText) titleEl.textContent = titleText;
  if (descEl && descText) descEl.textContent = descText;
}

function setActiveSourceBtn(target) {
  const b0 = document.getElementById("demoBtn0");
  const b1 = document.getElementById("demoBtn1");
  const up = document.getElementById("uploadBtnLabel");
  if (b0) b0.classList.toggle("active", target === "demo0");
  if (b1) b1.classList.toggle("active", target === "demo1");
  if (up) up.classList.toggle("active", target === "upload");
}

function switchMode(mode) {
  const quizSec = document.getElementById("quizSection");
  const verifySec = document.getElementById("verifySection");
  const tabQuiz = document.getElementById("tabQuiz");
  const tabVerify = document.getElementById("tabVerify");
  const quizStats = document.getElementById("quizStats");
  if (!quizSec || !verifySec || !tabQuiz || !tabVerify) return;

  const isVerify = mode === "verify";
  quizSec.style.display = isVerify ? "none" : "block";
  verifySec.style.display = isVerify ? "block" : "none";
  if (quizStats) quizStats.style.display = isVerify ? "none" : "flex";
  tabQuiz.classList.toggle("active", !isVerify);
  tabVerify.classList.toggle("active", isVerify);

  if (isVerify) {
    syncSkillForVerify(
      "B. 來源回查（查核實驗室）",
      "貼上文字或上傳檔案後，先拆出關鍵主張與高風險特徵，再核對原始出處或官方來源。"
    );
  } else if (typeof updateSkillGuideDisplay === "function") {
    updateSkillGuideDisplay();
  }
}

function toggleKeyVisibility() {
  const input = document.getElementById("userApiKey");
  const btn = document.getElementById("toggleKeyBtn");
  if (!input || !btn) return;

  if (input.type === "password") {
    input.type = "text";
    btn.textContent = "隱藏";
  } else {
    input.type = "password";
    btn.textContent = "顯示";
  }
}

function getApiKey() {
  const input = document.getElementById("userApiKey");
  return input ? input.value.trim() : "";
}

function setVerifyStatus(msg, type = "info") {
  const box = document.getElementById("verifyStatus");
  if (!box) return;
  box.style.display = "block";
  box.textContent = msg;
  box.dataset.type = type;
}

function clearVerifyArea() {
  const textarea = document.getElementById("verifyInput");
  const resultBox = document.getElementById("verifyResult");
  const statusBox = document.getElementById("verifyStatus");
  if (textarea) textarea.value = "";
  if (resultBox) resultBox.innerHTML = "";
  if (statusBox) statusBox.style.display = "none";
  setActiveSourceBtn(null);
  syncSkillForVerify(
    "C. 重置引導",
    "已清空查核輸入區；可載入示範案例、上傳檔案或輸入文字重新查核。"
  );
}

function loadDemoSample(index = 0) {
  const sample = DEMO_SAMPLES[index] || DEMO_SAMPLES[0];
  const textarea = document.getElementById("verifyInput");
  if (textarea) textarea.value = sample.content;
  setActiveSourceBtn(index === 0 ? "demo0" : "demo1");
  setVerifyStatus(`已載入「${sample.label}」，可直接點「開始 AI 查核分析」。`, "info");
}

function readTextFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("讀取文字檔失敗"));
    reader.readAsText(file, "utf-8");
  });
}

async function readPdfFile(file) {
  if (!window.pdfjsLib) throw new Error("PDF 解析套件未載入");
  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  const buf = await file.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
  const pages = Math.min(pdf.numPages, 15);
  const parts = [];

  for (let i = 1; i <= pages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const line = content.items.map((x) => x.str || "").filter(Boolean).join(" ");
    if (line.trim()) parts.push(line.trim());
  }
  return parts.join("\n\n");
}

async function readDocxFile(file) {
  if (!window.mammoth) throw new Error("Word (.docx) 解析套件未載入");
  const buf = await file.arrayBuffer();
  const res = await window.mammoth.extractRawText({ arrayBuffer: buf });
  return (res.value || "").trim();
}

async function handleFileUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  setActiveSourceBtn("upload");

  if (file.size > 8 * 1024 * 1024) {
    setVerifyStatus("檔案超過 8MB，請改用較小檔案或直接貼上文字。", "warn");
    event.target.value = "";
    return;
  }

  const name = file.name.toLowerCase();
  setVerifyStatus(`正在讀取「${file.name}」...`, "info");

  try {
    let text = "";
    if (name.endsWith(".docx")) {
      text = await readDocxFile(file);
    } else if (name.endsWith(".pdf")) {
      text = await readPdfFile(file);
    } else if (name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".csv")) {
      text = await readTextFile(file);
    } else {
      setVerifyStatus("僅支援 .pdf、.docx、.txt、.md、.csv；舊版 .doc 請先另存為 .docx 或 .pdf。", "warn");
      event.target.value = "";
      return;
    }

    text = (text || "").trim();
    if (!text) {
      setVerifyStatus(`「${file.name}」沒有擷取到文字（可能是掃描圖檔），請改貼文字。`, "warn");
      event.target.value = "";
      return;
    }

    const limit = 8000;
    const isLong = text.length > limit;
    const textarea = document.getElementById("verifyInput");
    if (textarea) textarea.value = isLong ? text.slice(0, limit) : text;

    setVerifyStatus(
      `已載入「${file.name}」${isLong ? "（內容較長，已擷取前 8,000 字）" : ""}`,
      "info"
    );
  } catch (err) {
    setVerifyStatus(`檔案解析失敗：${err?.message || "未知錯誤"}`, "warn");
  } finally {
    event.target.value = "";
  }
}

function safeParseJson(raw) {
  if (!raw) return null;
  const clean = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "").trim();
  try {
    return JSON.parse(clean);
  } catch (_) {
    const m = clean.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try {
      return JSON.parse(m[0]);
    } catch (__) {
      return null;
    }
  }
}

async function runFactCheck() {
  const textarea = document.getElementById("verifyInput");
  const resultBox = document.getElementById("verifyResult");
  const btn = document.getElementById("runVerifyBtn");
  const text = textarea ? textarea.value.trim() : "";
  const apiKey = getApiKey();

  if (!text) {
    setVerifyStatus("請先輸入文字、上傳檔案，或點選「載入示範」。", "warn");
    return;
  }

  if (!apiKey) {
    setVerifyStatus("未填寫 API Key，目前為你執行「本機特徵拆解示範」（填入自己的 Gemini API Key 可搭配即時搜尋做完整查核）。", "warn");
    renderDemoAnalysis(text, resultBox);
    syncSkillForVerify(
      "A. 快速破綻掃描（本機示範）",
      "已拆解輸入片段的數字、權威字眼與時效特徵；建議進一步回查原始出處確認。"
    );
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  if (btn) btn.disabled = true;
  setVerifyStatus("AI 正在分析主張、理由與來源...", "info");

  const prompt = `請針對使用者輸入的任何內容進行事實查核，拆出關鍵主張，並提供 riskLevel、reason 與 sources（無確切來源時 url 留空 ""，不可捏造網址）。若涉及現任職位或人物，請依據最新事實核對是否正確或已卸任／變更。只回傳 JSON：
{"summary":"","claims":[{"statement":"","riskLevel":"","reason":"","sources":[{"title":"","url":""}]}]}
內容：
${text}`;

  try {
    const endpoint =
      "[https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=](https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=)" +
      encodeURIComponent(apiKey);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }]
      })
    });
    clearTimeout(timer);

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setVerifyStatus(`API 失敗（${err?.error?.message || res.status}），已切換為本機特徵拆解示範。`, "warn");
      renderDemoAnalysis(text, resultBox);
      return;
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("\n") || "";
    const parsed = safeParseJson(rawText);

    if (!parsed || !Array.isArray(parsed.claims)) {
      setVerifyStatus("已完成 AI 回覆（純文字格式）。", "info");
      resultBox.innerHTML = `<div class="card"><div class="ai-box">${escapeHtml(rawText)}</div></div>`;
      return;
    }

    setVerifyStatus("查核分析完成！", "info");
    renderVerificationResult(parsed, resultBox);
  } catch (err) {
    clearTimeout(timer);
    setVerifyStatus(`連線或金鑰異常（${err?.name === "AbortError" ? "逾時" : "網路錯誤"}），已切換為本機特徵拆解示範。`, "warn");
    renderDemoAnalysis(text, resultBox);
  } finally {
    if (btn) btn.disabled = false;
  }
}

function analyzeSingleSegment(seg) {
  const trimmed = seg.trim();
  const len = [...trimmed].length;
  const hasNumber = /\d/.test(trimmed);
  const hasPercentOrStat = /\d+\s*%|百分比|比例|平均|統計|數據/.test(trimmed);
  const hasExtreme = /完全|全面|一定|絕對|百分之百|所有|唯一|從未/.test(trimmed);
  const hasSourceOrAuthority = /《.+》|期刊|論文|研究|報告|教育部|衛福部|法條|第\d+條|公告|官方/.test(trimmed);
  const hasUrl = /https?:\/\/\S+/i.test(trimmed);
  const hasRoleOrPerson = /市長|總統|副總統|院長|議員|里長|局長|部長|現任|擔任|馬英九|蔡英文|賴清德|柯文哲|蔣萬安|侯友宜/.test(trimmed);

  if (trimmed.includes("台北市長") && trimmed.includes("馬英九")) {
    return {
      statement: trimmed,
      riskLevel: "高風險（疑似職位／現任人物錯誤或過時）",
      reason: "馬英九曾任台北市長（1998–2006），並非現任台北市長；現行台北市長為蔣萬安（已於 2026 年九合一選舉連任）。若要查核最新人物或職位資訊，建議搭配個人 Gemini API Key 啟用即時搜尋或回查官方資料。",
      sources: [
        { title: "臺北市政府全球資訊網", url: "[https://www.gov.taipei/](https://www.gov.taipei/)" },
        { title: "中央選舉委員會", url: "[https://www.cec.gov.tw/](https://www.cec.gov.tw/)" }
      ]
    };
  }

  if (len <= 8 && !hasNumber && !hasRoleOrPerson) {
    return {
      statement: trimmed,
      riskLevel: "待補充脈絡（測試／短字串輸入）",
      reason: `目前輸入「${trimmed}」（共 ${len} 個字元），屬簡短測試字串，尚未包含明確事實主張或數據；你可以輸入任意敘述（例如「台北市長是馬英九」或含數字／出處的句子），或填入 Gemini API Key 進行完整查核。`,
      sources: [
        { title: "本機測試模式（填入個人 Gemini API Key 可查核任何即時與一般事實）", url: "" }
      ]
    };
  }

  const reasons = [];
  const sources = [];
  let level = "待查核（一般事實敘述）";

  if (hasRoleOrPerson) {
    level = "中／高風險（涉及人物身分、職位或任期變動）";
    reasons.push("句中包含人物或職位／任期資訊，人物職務容易隨時間或選舉變動，需核對最新官方資料與時間點。");
    sources.push({ title: "建議核對政府機關官網、選舉公告或權威新聞報導", url: "" });
  }

  if (hasSourceOrAuthority && (hasNumber || hasPercentOrStat || hasExtreme)) {
    level = "高風險（含出處／權威宣稱與數據或極端詞）";
    reasons.push("同時出現出處／權威字眼與數字或強烈詞彙，AI 容易拼接出看似有根據的說法。");
  } else if (hasPercentOrStat || hasNumber) {
    if (!hasRoleOrPerson) level = "中／高風險（含具體數字或統計宣稱）";
    reasons.push("句中包含數字或統計資訊，若缺少原始調查來源或抽樣說明，需特別防範數據幻覺。");
  } else if (hasExtreme) {
    if (!hasRoleOrPerson) level = "中風險（含絕對化／極端詞彙）";
    reasons.push("出現「全面／完全／一定」等絕對化字眼，實務情境中往往存在例外或條件限制。");
  } else if (!hasRoleOrPerson) {
    reasons.push(`句長 ${len} 字，屬一般描述或主張；若要查核特定事實真偽，建議填入 Gemini API Key 進行即時比對，並回查原始出處。`);
  }

  if (hasSourceOrAuthority) {
    reasons.push("偵測到疑似文獻、機構或法規關鍵字，建議直接回查原始出處核對是否真實存在。");
    sources.push({ title: "建議至對應官方網站、政府公開資料或學術資料庫核對出處", url: "" });
  }
  if (hasUrl) {
    reasons.push("句中包含網址連結，請留意連結是否有效且內容與宣稱一致，避免假連結或斷連。");
    sources.push({ title: "請直接開啟原始連結確認頁面內容與發布時間", url: "" });
  }
  if (sources.length === 0) {
    sources.push({ title: "無內建外部來源（建議填入 Gemini API Key 或至權威網站交叉比對）", url: "" });
  }

  return {
    statement: trimmed,
    riskLevel: level,
    reason: reasons.join(" "),
    sources
  };
}

function renderDemoAnalysis(text, container) {
  if (!container) return;

  if (text.includes("19.4 小時") && text.includes("92%")) {
    renderVerificationResult(
      {
        summary: "偵測到「權威期刊＋極端數據」組合，具高度幻覺風險。",
        claims: [
          {
            statement: "2025 年刊登於《Nature》的官方追蹤報告指出台灣高中生每週使用生成式 AI 寫作業達 19.4 小時",
            riskLevel: "高風險（疑似捏造文獻與數據）",
            reason: "AI 容易將知名期刊與精準小數點數字拼在一起營造權威感，需核對實際論文與統計來源。",
            sources: [{ title: "Nature 官網搜尋核對", url: "[https://www.nature.com/](https://www.nature.com/)" }]
          },
          {
            statement: "92% 教師放棄紙本作業，教育部全面取消紙本考試",
            riskLevel: "高風險（極端比例與政策宣稱）",
            reason: "出現極端百分比與全面性政策說法，應回查官方公告確認。",
            sources: [{ title: "教育部全球資訊網", url: "[https://www.edu.tw/](https://www.edu.tw/)" }]
          }
        ]
      },
      container
    );
    return;
  }

  const rawSegments = text
    .split(/[。！？\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const segments = rawSegments.length > 0 ? rawSegments.slice(0, 5) : [text];
  const claims = segments.map(analyzeSingleSegment);

  renderVerificationResult(
    {
      summary: `已針對你的輸入（共拆出 ${claims.length} 個檢視片段，總長 ${[...text].length} 字）完成本機特徵分析。`,
      claims
    },
    container
  );
}

function renderVerificationResult(parsed, container) {
  if (!container) return;
  const html = (parsed.claims || [])
    .map((c, idx) => {
      const srcs = Array.isArray(c.sources) && c.sources.length > 0
        ? c.sources.map((s) => {
            const title = escapeHtml(s.title || "查核來源");
            return s.url && /^https?:\/\//i.test(s.url)
              ? `<li><a href="${escapeAttr(s.url)}" target="_blank" rel="noopener noreferrer">${title}</a></li>`
              : `<li>${title}</li>`;
          }).join("")
        : "<li>無明確來源，請自行回查原始出處。</li>";

      return `
        <div class="card" style="margin-top:12px;">
          <span class="tag">${escapeHtml(c.riskLevel || "待確認")}</span>
          <h3 style="margin:4px 0 8px;font-size:1.05rem;">主張 ${idx + 1}：${escapeHtml(c.statement || "")}</h3>
          <p style="margin:0 0 8px;"><strong>理由：</strong>${escapeHtml(c.reason || "")}</p>
          <div><strong>資料來源：</strong><ul class="source-list" style="margin:4px 0 0;padding-left:20px;">${srcs}</ul></div>
        </div>
      `;
    })
    .join("");

  container.innerHTML = `
    <div class="card" style="margin-top:14px;">
      <span class="tag">查核分析結果</span>
      <p style="margin:6px 0 0;"><strong>摘要：</strong>${escapeHtml(parsed.summary || "")}</p>
      ${html}
    </div>
  `;
}

function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return String(str).replace(/"/g, "&quot;");
}