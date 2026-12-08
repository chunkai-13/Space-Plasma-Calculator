# 太空電漿物理計算與單位查詢工具 交接文檔（Handoff Documentation）

文件版本：v6.11  
更新日期：2026-12-09  
專案儲存庫：chunkai-13/Space-Plasma-Calculator (main branch)

---

## 一、 專案概述與系統定位

「太空電漿物理計算與單位查詢工具（Space Plasma Calculator）」是一款專為太空物理學家、天文物理學者及工程師設計的純前端單頁式漸進式網頁應用（Progressive Web App, PWA）。

系統整合三大核心業務模組：
1. **方程式速算庫（Presets / Equations）**：內建質點運動、磁流體波（MHD Waves）、動態激波（Kinetic Shocks）三大範疇的太空電漿物理公式，並支援典型太空環境（太陽風、磁層、電離層）預設值載入與即時物理數量級標尺比對。
2. **自訂運算工作台（Custom Builder）**：提供基於抽象語法樹（AST）的公式自訂建構引擎，支援符號運算、變數宣告、多項式運算、動態單位換算與雙向 LaTeX 輸入同步。
3. **單位與常數手冊（Lookup & Constants）**：提供太空常用制、高斯制（CGS）、國際標準制（SI）的物理常數查詢與物理量規格對照表，並內建即時單位換算器與微互動導引。

系統採純前端無框架（Vanilla JavaScript ES6+ 與模組化原生 CSS）架構，無依賴任何龐大前端框架（如 React 或 Vue），第三方函式庫僅引入 KaTeX 進行科學數學公式排版。

---

## 二、 核心架構決策（Architecture Decision Records, ADRs）

### ADR-001：純 CSS 互斥 Tab 視圖與乾淨 Hash 路由（v5.0）
* **問題背景**：先前版本三大區塊在頁面上縱向連續平鋪，造成行動端與桌面端過長滾動，降低操作聚焦度；且重新掛載 DOM 會破壞自訂工作台中正在編輯的公式 AST 狀態。
* **架構決策**：
  1. `<main>` 容器下的三大 `<section>`（`section-presets`、`section-builder`、`section-units`）設定為單一啟用模式（Single Active View）。
  2. 僅透過 CSS `.tab-pane.active { display: block; }` 與預設 `display: none;` 控制切換，嚴格禁止銷毀或重建 DOM，保證自訂運算工作台公式狀態零丟失。
  3. 雙向同步 `window.location.hash`（`#presets`、`#builder`、`#units`），監聽 `hashchange` 事件以原生支援瀏覽器上一頁與下一頁歷史導航。

### ADR-002：W3C WAI-ARIA 無障礙標準與 Roving Tabindex（v5.5）
* **問題背景**：鍵盤操作者與螢幕閱讀器使用者無法流暢導航主要分頁標籤，不符現代無障礙規範。
* **架構決策**：
  1. 頂部導覽列設定 `role="tablist"`，各分頁按鈕設定 `role="tab"`，內容容器設定 `role="tabpanel"`，並建立對應之 `aria-controls` 與 `aria-labelledby` 關聯。
  2. 實作 Roving Tabindex 機制：啟用中分頁設定 `tabindex="0"` 與 `aria-selected="true"`，未啟用分頁設定 `tabindex="-1"` 與 `aria-selected="false"`。
  3. 監聽 `keydown` 事件：支援方向鍵（`ArrowRight`、`ArrowDown`、`ArrowLeft`、`ArrowUp`）循環轉移焦點並即時觸發視圖啟用；支援 `Home` 鍵聚焦首項、`End` 鍵聚焦末項。

### ADR-003：典型太空環境基準態與髒狀態管理（v5.1）
* **問題背景**：當使用者選擇「1 AU 太陽風」等場景預設值後，若手動微調參數輸入框，UI 仍維持場景選中外觀，容易誤導使用者認為當前數值仍為標準場景數據。
* **架構決策**：
  1. 獨立實作 `PresetStateManager` 模組，在點選場景時記錄基準態（Baseline State）。
  2. 監聽參數輸入框之 `input` 事件，利用浮點數容差 $|val - baseline| > 10^{-6}$ 判定是否偏離。
  3. 當偏離時，場景按鈕立即切換為「已自訂（Customized / Modified）」橘色外框樣式並卸除標準選中狀態；若使用者手動還原至基準數值，按鈕自動恢復標準選中狀態。
  4. 提供「還原預設值」快捷機制，一鍵重新寫入該場景之標準物理參數。

### ADR-004：LaTeX 編輯器無損游標維持與撤銷棧隔離（v5.4）
* **問題背景**：自訂工作台中 LaTeX 輸入框在雙向綁定公式 AST 時，使用者於文字中段鍵入字元會導致字串被重置，原生 Caret 強制跳回末尾，破壞連續輸入體驗；且全域按鍵攔截會破壞文字框的原生 `Ctrl+Z` / `Cmd+Z` 撤銷棧。
* **架構決策**：
  1. 引入解析中互斥鎖 `isParsingFromInput`，輸入期間阻斷反向重繪。
  2. 實作字串語義等價比對（Semantic Identity Check），若內容結構未變則不重寫 `value`。
  3. 記錄鍵入時的選取範圍 `selectionStart` 與 `selectionEnd`，若必須回填則立即使用 `setSelectionRange()` 精準還原游標。
  4. 於工作台按鍵監聽器中隔離 `INPUT` 與 `TEXTAREA` 元素，保留原生撤銷歷史紀錄。

### ADR-005：太空電漿物理數值邊界防禦與抖動反饋（v5.3）
* **問題背景**：若輸入磁場 $B \le 0$、密度 $n \le 0$ 或溫度低於絕對零度，計算引擎會產出 `NaN`、`Infinity` 或負迴旋半徑等無物理意義數據。
* **架構決策**：
  1. 實作運算前置斷言（Pre-calculation Assertion）：強制校驗 $B > 0$、$n > 0$、$T \ge 0$、$m \ne 0$ 與 $q \ne 0$。
  2. 非阻塞錯誤反饋（Non-blocking Error UI）：嚴禁使用 `window.alert()`。數值違規時，出錯輸入框套用醒目紅色邊框與 `shake` 輕微抖動動畫；結果區域則以警示卡片明確提示出錯原因。數值合法後即時恢復常態運算。

### ADR-006：數量級標尺物理對稱映射（v4.7、v5.5）
* **問題背景**：迴旋週期 $T_C$ 數值極小（例如毫秒級 $3.57 \times 10^{-3}\text{ s}$），若直接計算對數會導致定位圓點截斷貼死於最左端，產生「頻率在磁層、週期在太陽風」的物理矛盾。
* **架構決策**：
  1. 時間維度標尺採用倒數映射 $f_{\text{equiv}} = 1/T_C$，其對數值 $\log_{10}(f_{\text{equiv}})$ 與頻率維度嚴格對齊。
  2. 數量級文字標籤特化為「太陽風 (長週期)」、「磁層 (毫秒級)」、「電離層 (微秒級)」，圓點精確落於磁層中段（約 49%），完整還原物理真實性。

### ADR-007：單位規格表 RWD 與微互動導引（v5.2、v5.6）
* **問題背景**：單位手冊五欄表格在行動裝置撐破視窗；點擊「帶入換算」後使用者無法直觀感知換算器已更新。
* **架構決策**：
  1. 表格包裹於獨立橫向滾動容器，小螢幕下「常用情境說明」折疊為問號彈窗，按鈕觸控熱區維持大於 44px $\times$ 44px。
  2. 點擊「帶入換算」時觸發微互動：按鈕切換「已帶入」樣式，畫面平滑滾動至換算器（`scrollIntoView({ behavior: 'smooth', block: 'nearest' })`），換算器觸發 0.8 秒淡藍色脈衝光效（`pulseGlow`），並將輸入框聚焦反白（`focus({ preventScroll: true })` 與 `select()`）。

### ADR-008：單檔 500 行代碼防線原則（Modular Defense Strategy）
* **架構決策**：為杜絕大型單體程式碼造成的維護困難與注意力稀釋（Attention Dilution），專案建立了 `./scripts/check-line-counts.sh` 檢測機制。全專案 30 個原生 JavaScript 與 CSS 模組之檔案行數皆強制限制在 500 行以內。

### ADR-009：公式 AST 引擎深化與不透明文件接縫（v5.8）
* **架構決策**：
  1. 將自訂公式 AST 運算、求值、格式化、因次檢驗與變異動作收斂至單一深模組 `FormulaASTEngine`。
  2. 對外徹底隱藏 `tokens` 陣列內部結構，提供語意化直接操作方法（`insertTerm`、`removeTerm`、`insertFraction`、`insertParentheses`、`clear`、`loadPreset`、`parseFromLatex`）。
  3. 內部自主維護 Undo/Redo 快照歷史棧與當前作用槽位路徑（Insertion Target）。
  4. 提供單一觀察者接縫（`subscribe`）廣播公式狀態快照，解除 UI 適配器間的級聯依賴。
  5. 遵循單檔 500 行限制，以單一公開門面（Facade Entry）組合私有適配器，並提供向後相容別名 `PlasmaCustomCalculator` 保證平滑漸進遷移。

### ADR-010：物理方程式求解器深化與視圖解耦（v5.9）
* **架構決策**：
  1. 將物理邊界防禦斷言（$B \le 0$、$n \le 0$、$T < 0$ 等）、數值計算、替代單位多制度計算與數量級標尺維度/比例解析，自 `tab-equations.js` 徹底解耦，收斂至純物理求解深模組 `EquationSolver`（`js/equation-solver.js`）。
  2. 提供純粹結構化的計算接縫：`solve(eqId, rawInputs, inputUnits, options) => EquationSolveResult`，違規以純資料物件回傳，不操作 DOM。
  3. `tab-equations.js` 職責降級為純視圖適配器（View Adapter），行數自 496 行驟降至 432 行，徹底消除單檔 500 行警報。
  4. 建立涵蓋所有核心領域公式之 Headless 單元測試（`tests/test-equation-solver.js`），實現物理計算零 DOM 依賴驗證。

### ADR-011：單位制度與物理常數深模組深化（v6.0）
* **架構決策**：
  1. 將跨制度單位轉換（SI、CGS、Space Physics）、指數字元正規化搜尋、多制度常數解析（$c$、$e$、$k_B$、$m_p$、$m_e$、$\mu_0$、$\varepsilon_0$、$G$、$R_E$、$AU$）收斂至純深度模組 `UnitSystemEngine`（`js/unit-system-engine.js`）。
  2. 提供統一轉換介面 `convert(value, fromUnitId, toUnitId, quantityIdOrCategory)`，回傳包含轉換值、格式化字串、比率與精準次冪標記之結構體。
  3. 封裝指數正規化比對（$\text{cm}^{-3} \leftrightarrow \text{cm⁻³}$）與多欄位檢索至 `searchQuantities(keyword)`。
  4. `tab-lookup.js` 降級為純視圖適配器，行數自 433 行降至 389 行，解耦 DOM 事件與物理換算。
  5. 建立完整 Headless 自動化測試套件（`tests/test-unit-system-engine.js`），全數通過 8 項斷言測試。

### ADR-012：全域反應式狀態庫與事件總線深化（v6.1）
* **架構決策**：
  1. 建立單一真實來源（SSOT）之深模組 `AppStateStore`（`js/app-state-store.js`），封裝語言、主題、作用中分頁、典型太空環境預設與髒狀態。
  2. 隱藏內部狀態字典，僅對外提供不可變凍結快照（`getSnapshot()`）與語意化變異接縫（`setLanguage`、`toggleLanguage`、`setTheme`、`toggleTheme`、`setActiveTab`、`setEnvironment`、`setDirty`）。
  3. 實作反應式全域訂閱（`subscribe`）、鍵值專屬訂閱（`subscribeKey`）與跨模組解耦事件總線（`on`、`off`、`emit`）。
  4. 安全封裝 `localStorage` 與系統偏好偵測，支援 Headless 環境安全降級。
  5. 解耦 `app.js` 與各控制器間的網狀直接依賴，並建立完整 Headless 單元測試套件（`tests/test-app-state-store.js`）。

### ADR-013：方程式速算庫雙欄科學儀表板與行動端原生 M3 互動架構（v6.4-v6.5）
* **問題背景**：先前版本在桌面端將方程式選單、參數輸入與計算結果縱向堆疊，寬螢幕空間利用率低且編輯參數時無法即時對照右側結果；在行動端則因導覽列佔據頂部空間、公式排版與解說層次分散，加上直向長清單與鍵盤未最佳化，影響單手查詢與連貫操作體驗。
* **架構決策**：
  1. **桌面端雙欄科學儀表板（`> 900px`，`css/presets-layout.css`）**：採用 Variant 1 之 `45fr / 55fr` 雙欄分割網格（Dual-Column Split Grid），左側承載選單與參數輸入，右側結果欄套用 `position: sticky` 常駐視窗；選單面板採雙列 `38fr / 62fr` 對稱分類與方程式下拉配置（Category Option 1）；公式展示舞台（Math Stage）採置中統一 KaTeX 多行數學排版（`\begin{gathered} \displaystyle ... \end{gathered}`）並搭配自動等比縮放（Formula Option A），防止長公式溢出。
  2. **行動端原生 M3 互動介面（`<= 768px`，`css/presets-mobile.css`）**：嚴格遵守 ADR-001 / ADR-002 / ADR-007 規範，直接複用單一 `#main-tabs-nav` DOM 節點轉為固定底部導覽列（Bottom Tab Bar）並適配 `env(safe-area-inset-bottom)` 安全區；於頂部建置行內摺疊查詢面板（Collapsible Inline Filter Accordion），與 `PresetStateManager` 髒狀態圓點即時連動；整合統一多行 KaTeX 字級與色彩之公式卡片並內嵌 M2 式置中物理解說；所有數值輸入框強制設定 `inputmode="decimal"` 以喚起行動端小數點數字鍵盤；結果區塊實作橫向滑動貼齊輪播（Horizontal Scroll-Snap Result Carousel），提供滑動提示、`k / N` 計數器與可互動分頁圓點。
  3. **設計系統標準化抽離**：將色彩、字級、間距與元件規範抽離至根目錄 `DESIGN.md`，建立與 Stitch 設計匯出相容之 Design Token 與稽核基準。

### ADR-014：單位與常數手冊桌面端 D1 雙欄儀表板與行動端 M1 卡片架構（v6.6）
* **問題背景**：先前版本之單位與常數手冊將物理常數、即時換算器與五欄單位規格表縱向堆疊，桌面端寬螢幕利用率不足且查詢規格表時難以即時對照換算器；行動端五欄表格則依賴橫向滾動與問號彈窗，增加單手檢索與閱讀負擔。
* **架構決策**：
  1. **單一 DOM 網格與彈性重排（`css/units-layout.css`）**：嚴格遵守單一 DOM 結構原則，僅透過 CSS Grid 與 Flexbox `order` 屬性於桌面端與行動端間切換版面順序，避免重複節點與狀態同步風險。
  2. **桌面端 D1 雙欄儀表板（`> 768px`）**：採用 `58fr / 42fr` 雙欄分割網格，左側承載物理量與常數查詢清單及規格表，右側配置 `position: sticky` 黏滯即時單位換算器（內建 `⇄` 單位互換按鈕與一鍵「複製」結果晶片）；分類與物理量下拉選單採 `38fr / 62fr` 對稱比例；五欄單位規格表依固定欄寬比例排版，消除桌面端橫向滾動條。
  3. **行動端 M1 卡片架構（`<= 768px`）**：延續 P0 M3 設計語言，複用 `#main-tabs-nav` 固定底部導覽列；頂部設置與 M3 一致之行內摺疊查詢面板（`#units-accordion-toggle`）；版面重排採「換算器優先（Converter-First）」置於首屏折線上方（Above the Fold），輸入框強制設定 `inputmode="decimal"`；規格表執行響應式表格轉卡片（Table-to-Card）轉換，將 `tbody tr` 轉為網格卡片並直接顯示完整 `.unit-desc-full` 說明文字，隱藏 `?` 問號彈窗與橫向滾動條，同時維持所有互動按鈕觸控熱區 `>= 44px`（符合 ADR-007 規範）。

### ADR-015：自訂運算工作台桌面端 D1 雙欄等比縮放與行動端 M1+M3 底部結果條架構（v6.9）
* **問題背景**：先前版本之自訂運算工作台將範例列、公式預覽、符號盤、參數清單與結果輸出縱向長條堆疊，桌面端編輯參數時無法即時對照公式與結果，且長公式容易折行或裁切；行動端在輸入參數時亦無法直接看見計算結果，必須反覆捲動頁面。
* **架構決策**：
  1. **桌面端 D1 雙欄工作台（`> 900px`，`css/builder-layout.css`）**：頂部配置全寬範例與 LaTeX 快捷輸入控制帶；下方採 `55fr / 45fr` 雙欄網格，左側承載分類符號盤與多項式項目清單，右側採 `position: sticky` 黏滯即時公式舞台、操作列與多制度結果輸出。
  2. **公式預覽區自動等比縮放（`BuilderPreviewUI.fitFormulaToContainer()`）**：於 `#interactive-formula-container` 內包裹 `.builder-formula-track`，在公式變更、視窗縮放與分頁切換時透過 `requestAnimationFrame` 量測實際寬度並計算等比縮放係數 `scale`（最低 `0.42`），確保長複合公式完整呈現於可視範圍內而不折行或裁切。
  3. **行動端 M1 佈局與 M3 底部常駐結果條（`<= 768px`）**：頂部採 M1 行內摺疊範例/LaTeX 面板（`#builder-accordion-toggle`），下方依序排列公式舞台、四欄符號盤與參數清單（輸入框全面強制 `inputmode="decimal"`）；每次變異即時觸發 `syncLiveResult()` 更新固定於底部導覽列上方之 M3 即時結果摘要條（`#builder-mobile-result-bar`），支援單鍵切換 `Space / SI / CGS` 制度並可點擊展開底部詳細結果滑出面板（`#builder-result-card.is-mobile-sheet-open`）。

---

## 三、 專案檔案清單與模組職責說明

目前專案檔案結構如下：

```
Space Plasma Calculator/
├── index.html                       # 主應用入口骨架，包含三大分頁標籤與無障礙標記
├── styles.css                       # 樣式聚合入口檔案（引用 css/ 下各子模組）
├── DESIGN.md                        # 設計系統規範與 Stitch 相容 Design Token 基準文件
├── app.js                           # 應用總調度器，負責路由、分頁切換、無障礙事件與全域狀態
├── constants.js                     # 物理常數與單位換算係數定義資料庫
├── equations.js                     # 方程式速算庫頂層匯整介面
├── calculator.js                    # 自訂運算工作台頂層匯整介面
├── manifest.json                    # PWA 應用設定檔
├── sw.js                            # PWA Service Worker 快取管理器（Network-First 策略）
├── 啟動應用.command                   # 本地快速雙擊啟動腳本
├── scripts/
│   └── check-line-counts.sh         # 單檔行數防線檢查自動化腳本（門檻 500 行）
├── css/
│   ├── base.css                     # 設計系統基礎變數、字體與全域 Reset
│   ├── layout.css                   # 視窗佈局、導覽列、互斥分頁面板樣式
│   ├── components.css               # 卡片、按鈕、輸入框、徽章等基礎元件樣式
│   ├── builder.css                  # 自訂工作台運算面板、工具列與 AST 畫布樣式
│   ├── builder-cards.css            # 自訂工作台公式項卡片樣式
│   ├── builder-layout.css           # 自訂工作台桌面端 D1 雙欄與行動端 M1+M3 底部結果條樣式
│   ├── lookup-equations.css         # 方程式速算卡片、數量級標尺、單位手冊與微互動動畫
│   ├── modern-ui.css                # 現代深色科技主題外觀、邊界錯誤震動動畫（shake）
│   ├── presets-layout.css           # 方程式速算庫桌面端 Variant 1 雙欄科學儀表板排版樣式
│   ├── presets-mobile.css           # 方程式速算庫行動端原生 M3 介面與結果輪播樣式
│   ├── units-layout.css             # 單位與常數手冊桌面端 D1 雙欄儀表板與行動端 M1 卡片樣式
│   └── responsive.css               # 行動裝置與窄螢幕響應式（RWD）排版適配規則
├── js/
│   ├── i18n.js                      # 雙語多語系字典與動態替換控制器（繁體中文 / 英文）
│   ├── app-state-store.js           # 全域反應式狀態庫與事件總線（SSOT 深模組）
│   ├── plasma-core.js               # 太空電漿物理核心演算法與數學公式運算庫
│   ├── unit-system-engine.js        # 跨制度單位換算、常數解析與指數正規化搜尋深模組
│   ├── equation-solver.js           # 物理方程式求解、邊界防禦與數量級映射深模組
│   ├── formula-ast-engine.js        # 自訂公式 AST 運算、求值、因次檢驗與歷史棧深模組
│   ├── equations-particle.js        # 單粒子迴旋、磁矩、漂移運動方程式定義
│   ├── equations-mhd-waves.js       # 磁流體波（阿爾芬波、磁聲波）方程式定義
│   ├── equations-kinetic-shocks.js  # 動態激波、朗繆爾波、德拜遮蔽方程式定義
│   ├── tab-equations.js             # 分頁一：方程式速算庫視圖與參數動態表單控制器
│   ├── preset-state-manager.js      # 典型太空環境基準態與髒狀態即時追蹤管理器
│   ├── app-ui.js                    # 物理數量級標尺、智慧單位下拉選單、剪貼簿控制器
│   ├── calculator-core.js           # 自訂運算 AST 節點、公式狀態管理核心
│   ├── calculator-evaluator.js      # 自訂運算語法解析器與安全數值評估器
│   ├── calculator-formatter.js      # 自訂運算 LaTeX 與數學字串格式化器
│   ├── builder-cards-items.js       # 自訂工作台項目卡片渲染器
│   ├── builder-cards-list.js        # 自訂工作台卡片清單與拖曳/調整排序器
│   ├── builder-preview.js           # 自訂工作台 KaTeX 公式即時預覽器
│   ├── tab-builder.js               # 分頁二：自訂運算工作台視圖控制器
│   └── tab-lookup.js                # 分頁三：單位與常數手冊、即時單位換算控制器
├── tests/
│   ├── test-app-state-store.js      # AppStateStore Headless 單元測試套件
│   ├── test-equation-solver.js      # EquationSolver Headless 單元測試套件
│   ├── test-formula-ast-engine.js   # FormulaASTEngine Headless 單元測試套件
│   └── test-unit-system-engine.js   # UnitSystemEngine Headless 單元測試套件
├── katex/                           # 離線 KaTeX 數學公式排版引擎
└── docs/
    └── handoff.md                   # 本系統交接文檔
```

---

## 四、 核心模組檔案行數稽核（截至 v6.11）

依據 `./scripts/check-line-counts.sh` 執行結果，全專案 42 個原始碼與測試檔案均完全合規：

| 檔案名稱 | 當前行數 | 規範上限 | 狀態 |
| :--- | :--- | :--- | :--- |
| `app.js` | 365 | 500 | 合格 OK |
| `calculator.js` | 71 | 500 | 合格 OK |
| `constants.js` | 357 | 500 | 合格 OK |
| `equations.js` | 19 | 500 | 合格 OK |
| `styles.css` | 14 | 500 | 合格 OK |
| `sw.js` | 94 | 500 | 合格 OK |
| `css/base.css` | 80 | 500 | 合格 OK |
| `css/layout.css` | 154 | 500 | 合格 OK |
| `css/components.css` | 473 | 500 | 合格 OK |
| `css/builder.css` | 327 | 500 | 合格 OK |
| `css/builder-cards.css` | 335 | 500 | 合格 OK |
| `css/builder-layout.css` | 487 | 500 | 合格 OK |
| `css/lookup-equations.css` | 440 | 500 | 合格 OK |
| `css/modern-ui.css` | 484 | 500 | 合格 OK |
| `css/presets-layout.css` | 249 | 500 | 合格 OK |
| `css/presets-mobile.css` | 345 | 500 | 合格 OK |
| `css/units-layout.css` | 279 | 500 | 合格 OK |
| `css/responsive.css` | 382 | 500 | 合格 OK |
| `js/i18n.js` | 364 | 500 | 合格 OK |
| `js/plasma-core.js` | 484 | 500 | 合格 OK |
| `js/app-state-store.js` | 324 | 500 | 合格 OK |
| `js/unit-system-engine.js` | 442 | 500 | 合格 OK |
| `js/equation-solver.js` | 281 | 500 | 合格 OK |
| `js/formula-ast-engine.js` | 447 | 500 | 合格 OK |
| `js/equations-particle.js` | 333 | 500 | 合格 OK |
| `js/equations-mhd-waves.js` | 295 | 500 | 合格 OK |
| `js/equations-kinetic-shocks.js` | 351 | 500 | 合格 OK |
| `js/tab-equations.js` | 407 | 500 | 合格 OK |
| `js/tab-lookup.js` | 482 | 500 | 合格 OK |
| `js/preset-state-manager.js` | 309 | 500 | 合格 OK |
| `js/app-ui.js` | 385 | 500 | 合格 OK |
| `js/calculator-core.js` | 366 | 500 | 合格 OK |
| `js/calculator-evaluator.js` | 313 | 500 | 合格 OK |
| `js/calculator-formatter.js` | 262 | 500 | 合格 OK |
| `js/builder-cards-items.js` | 272 | 500 | 合格 OK |
| `js/builder-cards-list.js` | 369 | 500 | 合格 OK |
| `js/builder-preview.js` | 484 | 500 | 合格 OK |
| `js/tab-builder.js` | 315 | 500 | 合格 OK |
| `tests/test-formula-ast-engine.js` | 115 | 500 | 合格 OK |
| `tests/test-equation-solver.js` | 86 | 500 | 合格 OK |
| `tests/test-unit-system-engine.js` | 143 | 500 | 合格 OK |
| `tests/test-app-state-store.js` | 117 | 500 | 合格 OK |

---

## 五、 版本演進歷程與已交付功能（Milestones）

* **v1.0 ~ v3.0**：完成太空電漿物理三大方程式庫（質點、波、激波）與基礎計算機功能，加入 KaTeX 離線排版支援，支援 PWA 離線安裝。
* **v3.1 ~ v3.7**：重構搜尋引擎，支援模糊匹配與即時標籤高亮；新增物理常數手冊與雙語國際化支援。
* **v4.0 ~ v4.9**：進行現代科學深色 UI 重構，引入數量級標尺（Order of Magnitude Context）；統一各卡片單位制標籤（SI、高斯制、太空常用制）；重構公式 AST 預覽。
* **v5.0**：實作純 CSS 互斥 Tab 視圖，消滅長滾動問題；建立乾淨的 URL Hash 路由體系（`#presets`、`#builder`、`#units`）。
* **v5.1**：實作典型太空環境預設值「髒狀態（Dirty State）」追蹤管理模組，提供即時狀態比對與一鍵還原機制。
* **v5.2**：針對行動裝置與窄螢幕全面優化單位規格對照表（RWD 橫向滾動容器、常用情境彈窗與符合無障礙觸控尺寸之按鈕）。
* **v5.3**：建立嚴格的數值邊界防禦與非阻塞錯誤回饋（前置斷言阻斷 $B \le 0$、$n \le 0$ 等無效輸入，觸發紅框輕微抖動動畫與解算結果警示卡片）。
* **v5.4**：解決自訂工作台 LaTeX 輸入框雙向綁定時的游標強制跳至尾端問題，實作無損選取範圍維持與原生撤銷歷史保護。
* **v5.5**：補齊導覽列 W3C WAI-ARIA 鍵盤導覽標準（Roving Tabindex、方向鍵循環切換、Home/End 支援）；修正數量級標尺時間週期對數映射。
* **v5.6**：優化單位手冊「帶入換算」微互動（平滑滾動至換算器、容器與輸入框 0.8 秒淡藍色脈衝光效、自動焦點轉移與文字全選）。
* **v5.7**：全面修復英文版介面下方程式速算庫（Formula Presets）結果卡片中「典型太空電漿環境數量級對照（Order of Magnitude Context）」區塊的中文字元殘留問題，標題、物理情境標籤（太陽風、磁層、電離層、微觀/動力學/巨觀尺度、磁能/熱能主導、激波強度）與軌道提示 tooltips 全數支援雙語自動切換。
* **v5.8**：落實 ADR-009 深化公式 AST 運算引擎（`FormulaASTEngine`），封裝內部 Term Nodes 陣列，提供不透明文件直接語意變異介面、內部快照歷史棧（Undo/Redo）與單向響應觀察者接縫（`subscribe`）；重構 `app-ui.js` 與 `tab-builder.js` 消滅接縫洩漏，並建立 Headless 自動化單元測試套件（`tests/test-formula-ast-engine.js`），全數通過 500 行防線。
* **v5.9**：落實 ADR-010 物理方程式求解深模組（`EquationSolver`），將參數邊界斷言（$B \le 0$、$n \le 0$ 等）、物理公式計算、替代單位與數量級標尺維度解析自視圖層完全解耦；`tab-equations.js` 行數自 496 行降至 432 行徹底解除行數警報，並建立 Headless 自動化單元測試套件（`tests/test-equation-solver.js`），實現純物理邏輯無 DOM 驗證。
* **v6.0**：落實 ADR-011 單位制度與物理常數深模組（`UnitSystemEngine`），整合跨制度單位換算（SI、CGS、Space）、多制度常數解析（$c$、$e$、$k_B$、$m_p$、$m_e$、$\mu_0$、$\varepsilon_0$、$G$、$R_E$、$AU$）、指數正規化搜尋（$\text{cm}^{-3} \leftrightarrow \text{cm⁻³}$）與制度自動偵測；`tab-lookup.js` 行數自 433 行降至 389 行，並建立 Headless 單元測試套件（`tests/test-unit-system-engine.js`），全數 8 項斷言測試通過。
* **v6.1**：落實 ADR-012 全域反應式狀態庫與事件總線（`AppStateStore`），建立不可變快照管理、鍵值訂閱（`subscribeKey`）與跨模組事件總線（`emit`/`on`/`off`）；解耦 `app.js` 與分頁控制器間的網狀依賴，並建立 Headless 單元測試套件（`tests/test-app-state-store.js`），全數 8 項斷言測試通過。
* **v6.2**：執行 `/code-review` 雙軸審查缺陷全面修復。修復 `sw.js` 離線快取資源版本脫鉤（更新至 `app.js?v=6.1`）；`tab-equations.js` 行數自 432 行縮減至 259 行達成 $< 260$ 行規格指標；消除控制器循環渲染與重複制度偵測；`FormulaASTEngine` 快照執行不可變凍結並補全 `insertFraction`、`insertParentheses`、`clear` 語意方法；`UnitSystemEngine` 支援 `\varepsilon_0` 等常數別名查詢。全專案 38 個模組皆合格，4 組單元測試共 32 項斷言全數通過。
* **v6.3**：執行端到端全面測試缺陷修復。修復語系切換時 `BuilderTabController` 缺失 `render()` 之未捕獲例外，保證多語系訂閱與動態視圖完整更新；徹底消除自訂運算工作台原生 `alert("DIMENSION_MISMATCH")`，依 ADR-005 轉為頁面內結構化非阻塞錯誤卡片並更新 Headless 測試；修復方程式速算庫輔助單位標籤洩漏 `[undefined]`；修復即時單位換算器缺少 `conversionMultiplierText` 洩漏 `(undefined ...)`；修復自訂工作台頂部因次狀態標籤未連動 AST 匹配物理量問題；補強行動端（$\le 375$ px）響應式排版（按鈕文字防垂直折行、環境預設快捷列橫向滾動支援）。全專案 38 個模組皆合規（$< 500$ 行），4 組單元測試共 33 項斷言全數通過。
* **v6.4**：Desktop P0 Variant 1 雙欄科學儀表板、Formula Option A 統一 KaTeX 多行排版與自動縮放、Category Option 1 對稱分類與方程式選單、Stitch `DESIGN.md` 設計系統抽離。
* **v6.5**：Mobile P0 M3 原生操作介面（固定底部導覽列 Bottom Tab Bar、頂部行內摺疊查詢面板與髒狀態圓點連動、統一字級與色彩之多行 KaTeX 公式區內嵌 M2 式置中物理解說、`inputmode="decimal"` 數字鍵盤、橫向滑動貼齊結果輪播與分頁圓點/計數器、`sw.js` 升級至 `plasma-calc-v6.5`）。
* **v6.6**：P1「單位與常數手冊（/units）」桌面端 D1 雙欄儀表板與行動端 M1 卡片架構（對稱搜尋與選單、黏滯換算器含互換與複製鈕、行動端行內摺疊選單與規格表卡片化、`sw.js` 升級至 `plasma-calc-v6.6`）。
* **v6.7**：修復即時單位換算器兩項顯示缺陷。於 `UnitSystemEngine` 新增 `cleanFloat()` 消除十進位冪次換算之 IEEE-754 浮點數尾數雜訊（如 `999.9999999999999`）；新增 `getUnitSymbol()` 修正 `tab-lookup.js` 直接洩漏內部 `unit.id` 之問題（涵蓋 10 項物理量共 28 個單位如 `mV_per_m`、`uT`、`cm_minus3`）；統一 `constants.js` 內 `baseUnitSI` 上標格式（`m⁻³`、`A/m²`、`W/m²`）；於 `tests/test-unit-system-engine.js` 擴充 Test 9 與 Test 10 全資料庫配對與符號完整性回歸測試（4 套套件共 35 項測試全數通過），並將 `sw.js` 升級至 `plasma-calc-v6.7`。
* **v6.8**：依據全新設計稿全面更新網站與 PWA 圖示資產。產生圓形透明去背之瀏覽器分頁 Favicon（`favicon-16.png`、`favicon-32.png`、`favicon.png`、`favicon.ico`），其餘導覽列品牌圖示（`icon.png`）、iOS 主畫面圖示（`apple-touch-icon.png`）及 PWA 清單圖示（`icon-192.png`、`icon-512.png`）維持正方形；同步更新 `index.html`、`manifest.json` 與 `sw.js`（`plasma-calc-v6.8`）。
* **v6.9**：實作 P2「自訂運算工作台（`/builder`）」桌面端 D1 與行動端 M1+M3 介面重構（`ADR-015`）。桌面端採 `55fr / 45fr` 雙欄科學儀表板（右欄黏滯常駐），並實作 `fitFormulaToContainer()` 讓長公式自動等比縮放完整呈現；行動端採 M1 行內摺疊範例/LaTeX 面板、`inputmode="decimal"` 數字鍵盤，並於底部導覽列上方常駐 M3 即時結果摘要條（支援即時重算、單鍵切換制度與點擊展開詳細結果滑出面板），`sw.js` 升級至 `plasma-calc-v6.9`。
* **v6.10**：隱藏行動版（`<= 768px`）垂直流程中之重複 `#builder-result-card` 卡片，僅保留底部常駐即時結果條（`#builder-mobile-result-bar`）與點擊「詳細」後開啟之滑出式結果面板；同步微調底部結果條定位（`bottom: calc(63px + env(safe-area-inset-bottom))`）消除與導覽列邊界交疊，並將 `sw.js` 升級至 `plasma-calc-v6.10`。
* **v6.11（當前版本）**：統一三大分頁導覽列（`#tab-btn-presets`、`#tab-btn-builder`、`#tab-btn-units`）與頂部深淺色切換鈕（`#theme-toggle-btn`）之圖示風格，全面以等線寬極簡線條內嵌 SVG（`24x24` 網格、`stroke-width="1.85"`、`currentColor` 繼承）取代原系統彩色 Emoji，並於 `css/layout.css`、`css/presets-mobile.css`、`css/responsive.css` 統一 `.ui-icon` 尺寸與置中對齊，將 `sw.js` 升級至 `plasma-calc-v6.11`。

---

## 六、 待辦事項與後續技術規劃（Roadmap & Backlog）

1. **CSS Design Token 一致性清理**：
   * 補齊 `css/lookup-equations.css` 未定義之 `--transition-fast`；收斂 `css/builder.css`、`css/builder-cards.css`、`css/components.css` 硬編碼 `#3b82f6` / `#a855f7` 至 `:root` 變數。
3. **方程式速算庫導出功能（Export Capability）**：
   * 支援將當前方程式計算之所有輸入、輸出與數量級標尺數據，一鍵導出為純文字報告、JSON 結構化資料或 CSV 試算表。
4. **自訂工作台預設模板擴充（Builder Presets Library）**：
   * 在自訂工作台中增加常用的複合式太空物理公式模板（如 Parker 太陽風流速解、磁重聯率公式、激波跳躍 Rankine-Hugoniot 關係式）。
5. **離線 Service Worker 增強與快取精準剔除**：
   * 建立自動化腳本以雜湊值（Content Hash）取代手動更新版本號（`?v=5.x`），提升快取更新的自動化與可靠度。
6. **單元測試與自動化迴歸測試套件**：
   * 建立基於原生環境的 Headless 測試腳本，自動校驗 `js/plasma-core.js` 內 40+ 道物理公式的理論數值精度與邊界防禦反應。

---

## 七、 驗證與部署標準作業流程（Deployment SOP）

接手工程師在修改任何程式碼並發布前，必須嚴格執行以下驗證步驟：

1. **檔案長度防線稽核**：
   ```bash
   cd "Space Plasma Calculator"
   ./scripts/check-line-counts.sh
   ```
   * 確保所有 41 個核心原始碼與測試檔案行數維持在 500 行以內，杜絕代碼膨脹。
2. **Headless 單元測試與語法完整性驗證**：
   ```bash
   for f in tests/test-*.js; do echo "=== $f ==="; /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc "$f"; done
   ```
   * 確保全部 4 組 JSC 單元測試套件（`tests/test-*.js`）通過且無任何 ES6+ 語法解析錯誤。
3. **版本號統一升級**：
   * 若修改了 CSS 或 JS，需於 `sw.js` 中提升 `CACHE_NAME`（如 `plasma-calc-v6.6`）。
   * 同步更新 `styles.css` 內的子模組引數、`index.html` 的資源引用版本標籤，以及 `sw.js` 內的 `ASSETS` 清單。
4. **Git 提交與推播**：
   ```bash
   git add .
   git commit -m "feat(scope): 描述具體功能與變更 (v6.6)"
   git push origin main
   ```
