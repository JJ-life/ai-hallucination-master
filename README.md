# AI 幻覺解密大師

115-1 學期期末專題開發專案（個人獨立開發，採模組化專案架構建置）。透過「真假訊息找碴」互動關卡與「AI 查核實驗室」，引導使用者辨識 AI 幻覺與進行事實查核，並於 12/07 個人作業中融入 GitHub Skill 互動策略引導。

## 12/07 個人作業（A）：引用 GitHub Skill 與功能增強說明

### 引用的 GitHub Skill Repo 與簡介
1. **遊戲化互動與即時回饋參考 — [`chuoneone/gamified-quiz`](https://github.com/chuoneone/gamified-quiz)**
   - **簡介**：以 `SKILL.md` 規範引導互動式遊戲化測驗與網頁互動設計，強調透過選項切換、得分／重設與即時回饋提升學習者參與感。
2. **模組化互動與介面結構參考 — [`mengto/skills`](https://github.com/mengto/skills)**
   - **簡介**：涵蓋網頁互動、視覺動效與技能結構規範的開源庫，強調清晰的觸發條件、模組化元件與瀏覽器可驗證的互動體驗。

### 如何融入本作品（單一整合作品，非獨立分開項目）
- 在既有 `index.html` 的主畫面中新增 **Skill 查核引導列（A. 破綻掃描 / B. 來源回查 / C. 重置引導）**，與「① 真假訊息找碴關卡」及「② AI 查核實驗室」共用同一份頁面與狀態。
- 於 `css/style.css` 補上 `.skill-guide-bar` 與 `.skill-guide-top` 樣式，維持與全站一致的暖紙底、琥珀橘與深藍視覺風格。
- 於 `js/app.js` 與 `js/verifier.js` 加入 `applySkillStrategy()`、`updateSkillGuideDisplay()`、`syncSkillForVerify()` 及 `R` 鍵重設引導，依目前關卡類型、查核建議或查核實驗室模式動態更新提示。

### 增強後 Web App 網址與畫面截圖
- **Web App 網址**：`https://ai-hallucination-master.vercel.app`
- **畫面截圖**：
  > （請在此貼上增強功能後、實際執行 `AI 幻覺解密大師` 的畫面截圖）

## 開發者與模組規劃
| 開發者 | 負責項目 | 負責目錄／檔案 |
| :--- | :--- | :--- |
| **許安杰** | 個人全端建置、版控分支管理與雲端部署 | `index.html`, `css/style.css`, `js/app.js`, `js/verifier.js`, `data/cases.json`, `docs/proposal.md`, `README.md` |

## 專案目錄結構
- `index.html`：主畫面入口（含找碴關卡、查核實驗室與 Skill 查核引導列）
- `css/style.css`：介面樣式
- `js/app.js`：關卡、計分與 Skill 策略引導邏輯
- `js/verifier.js`：AI 查核實驗室、檔案解析與模式切換邏輯
- `data/cases.json`：幻覺案例資料
- `docs/proposal.md`：專題企劃說明

## 目前建置進度
- [x] 建立個人期末專題 GitHub 儲存庫並加入指導老師 (`johnliontw.ad@gmail.com`) 為協作者
- [x] 建立模組化專案資料夾結構與 `main` / `dev` 分支
- [x] 完成第一版「真假訊息找碴」互動原型與 Vercel 雲端部署
- [x] 融入 GitHub Skill 互動引導功能並更新 12/07 個人作業說明