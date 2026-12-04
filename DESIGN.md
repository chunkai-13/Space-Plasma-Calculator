---
name: Space Plasma Calculator
colors:
  background: '#090d16'
  on-background: '#f8fafc'
  surface: '#0f172a'
  surface-dim: '#090d16'
  surface-bright: '#1e293b'
  surface-container-lowest: '#0b1120'
  surface-container-low: '#131c31'
  surface-container: '#151d30'
  surface-container-high: '#1a243d'
  surface-container-highest: '#1e293b'
  surface-variant: '#1e293b'
  on-surface: '#f8fafc'
  on-surface-variant: '#cbd5e1'
  inverse-surface: '#f8fafc'
  inverse-on-surface: '#0f172a'
  outline: '#94a3b8'
  outline-variant: '#243044'
  surface-tint: '#38bdf8'
  primary: '#38bdf8'
  on-primary: '#ffffff'
  primary-container: '#0ea5e9'
  on-primary-container: '#f8fafc'
  inverse-primary: '#0284c7'
  secondary: '#06b6d4'
  on-secondary: '#ffffff'
  secondary-container: '#164e63'
  on-secondary-container: '#cffafe'
  tertiary: '#8b5cf6'
  on-tertiary: '#ffffff'
  tertiary-container: '#3b82f6'
  on-tertiary-container: '#eff6ff'
  error: '#f43f5e'
  on-error: '#ffffff'
  error-container: '#2d1220'
  on-error-container: '#fda4af'
  success: '#10b981'
  warning: '#f59e0b'
  info: '#6366f1'
typography:
  stat-lg:
    fontFamily: JetBrains Mono
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 43px
    letterSpacing: -0.02em
  stat-md:
    fontFamily: JetBrains Mono
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 33px
    letterSpacing: -0.02em
  formula-lg:
    fontFamily: JetBrains Mono
    fontSize: 23px
    fontWeight: '700'
    lineHeight: 41px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: SF Pro Text
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 25px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: SF Pro Text
    fontSize: 17px
    fontWeight: '700'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-base:
    fontFamily: SF Pro Text
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 23px
    letterSpacing: '0'
  body-sm:
    fontFamily: SF Pro Text
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: '0'
  label-caps:
    fontFamily: SF Pro Text
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0.05em
  label-xs:
    fontFamily: SF Pro Text
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
rounded:
  xs: 4px
  sm: 6px
  DEFAULT: 10px
  md: 10px
  lg: 14px
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  margin-mobile: 12px
  margin-desktop: 20px
  max-width: 1080px
---

# Design System: Space Plasma Calculator

> 本設計系統文件萃取自 `Space Plasma Calculator` 專案根目錄原始碼。此專案為純前端無框架 PWA（Vanilla HTML、原生 CSS 模組化架構與 ES6+ 搭配離線 KaTeX），並無 `src/` 目錄、`package.json` 或 Tailwind 設定檔，所有視覺規範集中定義於 `styles.css`、`css/` 目錄下之 8 個樣式模組、`index.html` 與 `manifest.json`。

---

## 1. Visual Theme & Atmosphere

`Space Plasma Calculator` 採用源自 Raycast 與 Linear 設計哲學的現代科學極簡風格（Modern Scientific Minimalist UI）。系統預設以深邃的夜空黑曜藍（`#090d16`）作為底層畫布，模擬太空物理觀測站與精密儀器的低眩光作業環境，同時保留高潔淨度的淺色實驗室模式（`#f8fafc`）以因應日間或投影展示需求。整體色調冷冽、理性且高度克制，透過層層遞進的石板藍灰表面與極細微的半透明邊框（`rgba(255, 255, 255, 0.08)`）區分資訊層級，避免過度裝飾性的陰影與雜訊。

在空間與密度策略上，介面屬於「中高度資訊密度（Medium-High Information Density）」的專業運算工作台。主容器寬度限制於 `1080px` 並以 `4px` 為基礎韻律，將空間優先配置給數學公式渲染（KaTeX）、多制度單位並列膠囊、與 `Physical Context Meter` 數量級標尺，同時維持充足的卡片內距（`1.5rem`）與輸入群組呼吸空間，確保科學家與工程師在檢視大量科學記號與多項式結構時依然保持視覺焦點。

---

## 2. Color Palette & Roles

色彩系統以深色模式（`html.dark`，同時為 `index.html` 與 `manifest.json` 預設模式）為主軸，並透過 `:root` 與 `html:not(.dark)` 提供完整的雙主題對應。

### Primary Foundation

| 色彩名稱 | Dark Mode (預設) | Light Mode | CSS 變數 / 來源 | 角色與使用場景 |
| :--- | :--- | :--- | :--- | :--- |
| Deep Space Obsidian | `#090d16` | `#f8fafc` | `--bg-primary` | 頁面最底層全域畫布與 PWA `theme_color` / `background_color` |
| Midnight Slate Surface | `#0f172a` | `#ffffff` | `--bg-surface` | 頂部 Sticky 導覽列、`Equation Preview Board` 與分式卡片容器基底 |
| Deep Indigo Card | `#131c31` | `#ffffff` | `--bg-card` | 主要功能卡片（`.card`、`.modern-result-card`、`.result-card`）與表格儲存格 |
| Raised Telemetry Slate | `#151d30` | `#f8fafc` | `--surface-raised` | 單位規格表凍結表頭（`.unit-table thead th`） |
| Interactive Overlay Slate | `#1a243d` | `#edf2f7` | `--surface-overlay` | Hover 浮起表面、Popover 說明氣泡（`.unit-desc-tooltip-bubble`） |
| Subtle Control Surface | `#1e293b` | `#f1f5f9` | `--bg-subtle` | 次要按鈕、Tab 切換列軌道、環境預設列、換算器容器與代碼膠囊 |
| Recessed Input Abyss | `#0b1120` | `#ffffff` | `--bg-input` | 文字輸入框、數字框、單位下拉選單與運算元切換器軌道 |
| Hairline Frost Border | `rgba(255, 255, 255, 0.08)`（合成參考 `#243044`） | `#e2e8f0` | `--border-color` | 全站卡片、輸入框、分隔虛線與元件外框 |

### Accent & Interactive

| 色彩名稱 | Dark Mode (預設) | Light Mode | CSS 變數 / 來源 | 角色與使用場景 |
| :--- | :--- | :--- | :--- | :--- |
| Plasma Sky Blue | `#38bdf8` | `#0284c7` | `--brand-primary` / `--border-focus` | 主行動按鈕（`.btn`）、啟用中 Tab 文字、輸入框聚焦邊框、物理量數值主色 |
| Ionized Azure Hover | `#0ea5e9` | `#0369a1` | `--brand-hover` | 主按鈕 Hover 狀態、`Formula Document` 中物理量節點晶片（`.token-qty`） |
| Atmospheric Glow | `rgba(56, 189, 248, 0.25)` | `rgba(14, 165, 233, 0.15)` | `--brand-glow` | 聚焦外光暈（`0 0 0 3px`）、啟用篩選標籤底色、帶入換算脈衝光效 |
| Magnetosphere Cyan | `#06b6d4` | `#06b6d4` | `--accent-cyan` / `--color-cyan` | 結果卡頂部漸層終點色、`Physical Context Meter` 磁層區段、括號子項輔助框 |
| Structural Blueprint Blue | `#3b82f6` | `#3b82f6` | 硬編碼於 `css/builder.css`、`css/builder-cards.css`、`css/components.css` | `Formula Document` 呼吸游標（`.formula-caret-slot.active`）、直式分式槽位框線、主要結果網格框線 |
| Constant Violet | `#8b5cf6`（整併 `#a855f7`） | `#8b5cf6` | `--accent-purple` / `.token-const` | 物理常數 `Term Node` 節點晶片底色與文字強調 |

### Typography & Text Hierarchy

| 色彩名稱 | Dark Mode (預設) | Light Mode | CSS 變數 / 來源 | 角色與使用場景 |
| :--- | :--- | :--- | :--- | :--- |
| Starlight White | `#f8fafc` | `#0f172a` | `--text-primary` | 標題、主要內文、KaTeX 公式文字、輸入數值與按鈕文字 |
| Cool Silver Slate | `#cbd5e1` | `#475569` | `--text-secondary` | 表單標籤、分式標題、表格說明文字與計算單位附註 |
| Muted Nebula Gray | `#94a3b8` | `#64748b` | `--text-muted` | 卡片描述（`.card-desc`）、佔位提示、未啟用 Tab、單位制度小標籤 |

### Functional States

| 色彩名稱 | 色碼 | CSS 變數 / 來源 | 角色與使用場景 |
| :--- | :--- | :--- | :--- |
| Aurora Emerald (Success) | `#10b981`（文字輔助 `#34d399` / `#059669`） | `--color-emerald` / `.badge-si` | 因次平衡徽章（`.dim-badge-modern.valid`）、已複製狀態（`.btn-copy-chip.copied`）、SI 制度徽章、已帶入狀態 |
| Solar Amber (Warning / Operator) | `#f59e0b`（文字輔助 `#d97706`） | `--accent-amber` / `--color-amber` | 環境預設偏離髒狀態（`.is-customized` 虛線框）、運算元節點晶片（`.token-op`）、CGS 制度徽章、`Physical Context Meter` 電離層區段 |
| Crimson Flare (Error) | `#f43f5e`（淺色文字 `#fda4af`） | `--accent-rose` / `--color-rose` | 物理邊界違規（`.smart-input-error`）、因次衝突警示卡（`.mismatch-warning-card`）、`.calc-error-banner` 與刪除按鈕 Hover |
| Solar Wind Indigo (Info) | `#6366f1` | `--color-indigo` | `Physical Context Meter` 太陽風數量級區段軌道 |

---

## 3. Typography Rules

專案採用三軌字體策略，區分介面導覽、高精準科學數值與數學公式排版：

1. **介面無襯線字體（`--font-sans`）**：`-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif`。優先呼叫作業系統原生字體，兼具清晰的中英文混排可讀性與極速載入效能。
2. **科學數值與代碼等寬字體（`--font-mono-code` / `--font-mono`）**：`"JetBrains Mono", "Fira Code", "SF Mono", Menlo, Monaco, Consolas, monospace`。於 `css/modern-ui.css` 中透過 `.font-mono`、`.val` 等選擇器強制啟用 `font-variant-numeric: tabular-nums` 與緊湊字距 `-0.02em`，確保科學記號（如 `3.9789e-11`）在垂直欄對齊或動態更新時不發生水平跳動。
3. **離線數學公式引擎（KaTeX）**：引入本地 `katex/katex.min.css` 與 `katex/katex.min.js`，於 `.formula-math` 與 `.preview-formula-math` 中以左對齊渲染標準數學排版。

### Hierarchy & Weights

| 層級角色 | 字體家族 | 尺寸 | 字重 | 行高 | 字距 | 對應元件 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Major Display Value | `--font-mono` | `2.25rem` (`36px`) | `800` (ExtraBold) | `1.2` | `-0.02em` | `.number-display`（主結果大數字，768px 以下縮至 `1.75rem`） |
| High-Contrast Result | `--font-mono-code` | `1.65rem` (`26.4px`) | `700` (Bold) | `1.25` | `-0.02em` | `.result-val-display`、`.conv-val-big`（`1.6rem`） |
| Formula Preview & KPI | `--font-mono` | `1.45rem` (`23.2px`) | `700`–`800` | `1.8` | `-0.02em` | `.preview-formula-math`、`.res-value`、`.eq-out-value .val` |
| Section Card Title | `--font-sans` | `1.15rem` (`18.4px`) | `700` (Bold) | `1.4` | `0` | `.card-title` |
| Brand Navbar Title | `--font-sans` | `1.05rem` (`16.8px`) | `700` (Bold) | `1.4` | `-0.01em` | `.brand-title`（480px 以下縮至 `0.85rem` 並單行截斷） |
| Body & Navigation | `--font-sans` | `0.95rem` (`15.2px`) | `400` / `600` | `1.5` | `0` | `body`、`.tab-btn`、`.terms-header-title` |
| Table & Card Desc | `--font-sans` | `0.88rem` (`14.08px`) | `400`–`500` | `1.45` | `0` | `.card-desc`、`.unit-table`、`.result-sys-selector` |
| Uppercase Micro Label | `--font-sans` | `0.75rem`–`0.8rem` (`12px`–`12.8px`) | `600`–`700` | `1.35` | `0.03em`–`0.05em` | `.res-label`、`.env-presets-title`、`.result-val-title` |
| Badge & Meter Caption | `--font-sans` / `--font-mono` | `0.7rem`–`0.78rem` (`11.2px`–`12.5px`) | `600`–`700` | `1.2`–`1.35` | `0.02em` | `.dim-badge-modern`、`.unit-sys-badge`、`.context-meter-labels` |

### Spacing Principles

數值與單位展示（如 `.res-value` 與 `.alt-unit-pill .unit-val`）強制套用 `white-space: nowrap`、`word-break: keep-all` 與 `hyphens: none`，防止負號、指數連字號或科學記號在窄容器內遭錯誤拆行；標籤性文字（如 `.env-presets-title` 與 `.res-label`）透過全大寫 `text-transform: uppercase` 搭配 `0.03em` 至 `0.05em` 字距建立視覺停頓與結構邊界。

---

## 4. Component Stylings

### Buttons

1. **Primary CTA（`.btn`）**：實心 `--brand-primary` 背景搭配純白文字，圓角 `--radius-md`（`10px`），內距 `0.6rem 1.25rem`（大型計算按鈕 `.btn-large` 為 `0.75rem 1.75rem`、`1.05rem` 字級）。Hover 切換 `--brand-hover` 並加上 `0 4px 10px var(--brand-glow)`。
2. **Secondary & Outline（`.btn-secondary` / `.btn-outline`）**：次要按鈕採用 `--bg-subtle` 底色配 `1px` `--border-color`；外框按鈕採用透明底色與 `--brand-primary` 實線邊框，Hover 填充 `--brand-glow`。
3. **Navbar Pill Controls（`.btn-ctrl`）**：膠囊全圓角（`--radius-full`），`--bg-subtle` 底色配 `1px` 邊框，內距 `0.45rem 0.85rem`，強制 `white-space: nowrap` 與 `flex-shrink: 0`。
4. **Environment Preset Pills（`.env-pill-btn`）**：全圓角膠囊，預設 `--bg-card` 底色，Hover 上浮 `translateY(-1px)`；啟用態 `.active` 轉為實心 `--brand-primary` 搭配光暈；當使用者偏離基準參數時（`.is-customized`），邊框切換為 `1px dashed #f59e0b` 橘色虛線並顯示 `.preset-dirty-tag` 標記，搭配全圓角「還原預設值」按鈕（`.btn-reset-preset`）。
5. **Copy Chips（`.btn-copy-chip`）**：小圓角 `--radius-sm`（`6px`），內距 `0.35rem 0.6rem`，複製成功時加入 `.copied` 轉為實心翡翠綠 `#10b981` 與白字。

### Cards & Containers

1. **Standard Card（`.card`）**：`--bg-card` 底色、`1px solid var(--border-color)` 邊框、`--radius-lg`（`14px`）大圓角、內距 `1.5rem`（手機端縮為 `1.15rem`）、底部外距 `1.5rem` 與 `--shadow-sm`。
2. **High-Contrast Result Card（`.modern-result-card`）**：`--radius-md` 圓角、內距 `1.15rem`、`--shadow-md`，頂部透過 `::before` 繪製 `3px` 高的 `--brand-primary` 至 `--accent-cyan` 水平漸層色帶作為視覺識別錨點。
3. **Multi-System Unit Pills（`.alt-unit-pill`）**：展示於 `.alt-units-grid`，`--bg-subtle` 底色、`--radius-md` 圓角、內距 `0.65rem 0.9rem`，左側標示制度簡稱（`.unit-system`），中央顯示等寬數值（`.unit-val`），右側對齊截斷單位名稱（`.unit-name`）。當前選定制度套用 `.active` 實心框線與 `--brand-glow` 底色。
4. **Formula Preview Board（`.equation-preview-board`）**：`--bg-surface` 底色、`1px` 邊框搭配左側 `4px solid var(--brand-primary)` 強調線，呈現專業編輯器畫布感。

### Navigation

1. **Sticky Glass Navbar（`.navbar`）**：黏滯頂部（`position: sticky; top: 0; z-index: 50;`），`--bg-surface` 底色搭配 `backdrop-filter: blur(10px)` 玻璃霧化效果與底部 `1px` 分隔線。
2. **Segmented Tab Bar（`.tabs-header`）**：三等分彈性列（`flex: 1`），`--bg-subtle` 軌道底色、內距 `0.35rem`、外圓角 `--radius-lg`。啟用分頁按鈕（`.tab-btn.active`）浮起為 `--bg-card` 底色與 `--brand-primary` 文字並帶 `--shadow-sm`。鍵盤聚焦時 `.tab-btn:focus-visible` 顯示 `2px solid var(--brand-primary)` 外框（`outline-offset: 2px`）。

### Inputs & Forms

1. **Base Inputs（`.form-input` / `.form-select`）**：`--bg-input` 底色、`1px solid var(--border-color)` 邊框、`--radius-md` 圓角、`0.55rem 0.75rem` 內距。輸入框使用 `--font-mono`，下拉選單使用 `--font-sans`。Focus 時邊框轉為 `--border-focus` 並套用 `0 0 0 3px var(--brand-glow)`。
2. **Smart Input Group（`.smart-input-group`）**：將數值輸入（`.smart-input-field`）與內嵌單位選擇器（`.smart-unit-select`）整合於單一 `--radius-sm` 容器內，單位選擇器以 `1px solid var(--border-color)` 左框線分隔並採用 `--bg-subtle` 底色。
3. **Physical Boundary Error State（`.smart-input-error` / `.input-shake`）**：當物理參數違反邊界條件（如 $B \le 0$ 或 $n \le 0$），輸入群組套用 `#f43f5e` 邊框與 `rgba(244, 63, 94, 0.35)` 外暈，並觸發 `0.35s` 的 `inputShake` 左右抖動關鍵幀動畫；下方呈現 `.calc-error-banner` 與 `26px × 26px` 圓形錯誤徽章（`.error-badge`）。

### Domain-Specific Components

1. **Physical Context Meter（`.context-meter-box`）**：位於方程式結果卡底部，以 `border-top: 1px dashed var(--border-color)` 分隔。軌道（`.context-meter-track`）高 `8px`、全圓角，內部包含三段半透明色塊（`opacity: 0.65`）：太陽風區段（`left: 5%; width: 30%`，Indigo `#6366f1`）、磁層區段（`left: 40%; width: 25%`，Cyan `#06b6d4`）與電離層區段（`left: 70%; width: 25%`，Amber `#f59e0b`）。數值位置以 `16px × 16px` 純白圓點搭配 `3px solid var(--brand-primary)` 外框標記，移動時套用 `0.3s cubic-bezier(0.4, 0, 0.2, 1)` 平滑過渡。
2. **Formula Document & Term Node System**：
   - 互動看板（`.interactive-formula-container`）使用最小高度 `52px`、水平可捲動的晶片容器，節點之間配置 `10px × 32px` 游標槽位（`.formula-caret-slot`），啟用時縮窄為 `3px` 藍色實線並執行 `1s` `blinkCursor` 呼吸閃爍。
   - `Term Node` 晶片依物理語義區分四色：物理量（`.token-qty`，Sky `#0ea5e9`）、常數（`.token-const`，Violet `#a855f7`）、運算元（`.token-op`，Amber `#f59e0b`）、括號（`.token-paren`，Slate `#64748b`）。
   - 直式分式結構（`.formula-fraction-block`）以垂直彈性排版呈現分子格、`2px` 分數線與分母格，槽位（`.fraction-slot`）最小尺寸 `36px × 28px`，未填入時顯示藍色虛線框。
   - 多項式項目清單支援單卡收合（`.is-collapsed` 旋轉箭頭 `-90deg` 並顯示 `.term-summary-badge` 摘要）與精簡已選物理量徽章（`.selected-qty-chip`）。
3. **Unit Specification Table & Micro-Interaction**：
   - 包裹於 `.sticky-table-wrapper`（最大高度 `480px`），表頭凍結並帶陰影。
   - 表格內「帶入換算」按鈕（`.btn-apply-conv`）強制保持最小 `44px × 44px` 觸控熱區；點擊後觸發 `0.8s` `pulseGlow` 淡藍色脈衝光效引導視覺至換算器。

---

## 5. Layout Principles

### Grid & Structure

1. **Centered Workspace Container（`.app-container`）**：最大寬度 `1080px`，水平居中（`margin: 0 auto`），桌機內距為 `1.5rem 1.25rem 3rem`。
2. **Adaptive CSS Grids**：
   - 方程式多輸出網格（`.eq-outputs-grid`）：`repeat(auto-fit, minmax(290px, 1fr))`，間距 `1rem`。
   - 自訂工作台結果網格（`.result-main-grid`）：`repeat(auto-fit, minmax(220px, 1fr))`，間距 `0.85rem`。
   - 多制度單位膠囊網格（`.alt-units-grid`）：`repeat(auto-fill, minmax(320px, 1fr))`，間距 `0.75rem`。

### Whitespace Strategy

系統以 `4px` 為基本節奏單位，透過階層化留白避免科學數據擁擠：元件內部微間距為 `0.35rem`–`0.65rem`，表單群組間距為 `0.75rem`–`0.85rem`，卡片標準內距為 `1.5rem`，大區塊與分頁切換列下方保留 `1.25rem`–`1.75rem` 垂直間距。

### Alignment & Visual Balance

所有數學公式、輸入標籤與表格內容維持左對齊，建立穩定的閱讀掃描軸線；主結果數值與單位採 `align-items: baseline` 基線對齊；卡片標頭（`.result-card-header`、`.preview-header`、`.terms-header-bar`）一律採用 `justify-content: space-between` 左右分佈標題與操作按鈕。

### Responsive Behavior & Touch

樣式採桌面優先（Desktop-First `max-width`）三段響應式斷點，並全面整合 iOS `env(safe-area-inset-top/bottom/left/right)` 安全區域：

1. **`@media (max-width: 1024px)`（平板與小筆電）**：單位規格表容器啟用平滑橫向觸控滾動（`-webkit-overflow-scrolling: touch`），表格維持 `min-width: 640px`。
2. **`@media (max-width: 768px)`（標準行動裝置）**：
   - 所有的多欄網格（`.eq-outputs-grid`、`.result-main-grid`、`.alt-units-grid`）與水平表單（`.term-body`、`.calc-actions-row`）全面塌縮為單欄垂直堆疊，按鈕擴展至 `width: 100%`。
   - 單位規格表隱藏長篇情境說明文字（`.unit-desc-full`），改於 `58px` 窄欄內顯示 `44px × 44px` 圓形問號按鈕（`.btn-unit-desc-pop`）與懸浮氣泡（`.unit-desc-tooltip-bubble`）。
   - LaTeX 快捷輸入列折行，解析套用按鈕全寬顯示；符號分類列改為隱藏捲軸的橫向滑動軌道。
3. **`@media (max-width: 480px)`（窄螢幕手機，如 `375px` 視口）**：
   - 導覽列縮減水平內距至 `0.75rem`，品牌標題單行截斷（`text-overflow: ellipsis`），主題切換鈕隱藏 `.theme-text` 僅保留圖示以防文字垂直折行。
   - 環境預設場景列（`.env-presets-container`）從自動換行轉為單行橫向滑動軌道（`flex-wrap: nowrap; overflow-x: auto`），杜絕頁面水平溢出。

---

## 6. Design System Notes for Stitch Generation

### Language to Use

向 Stitch 描述此介面時，應使用「高對比深空觀測儀表板」、「精密科學計算工作台」、「Raycast 與 Linear 風格極簡主義」、「冷冽石板藍灰層次」、「等寬表格式科學記號排版」、「玻璃霧化頂部導覽列」與「非阻塞式邊界防禦警示」等語彙，避免在提示詞中直接撰寫原始 CSS 程式碼。

### Color References

- 深空黑曜底色（Deep Space Obsidian `#090d16`）與午夜石板表面（Midnight Slate `#0f172a`）
- 深靛藍卡片容器（Deep Indigo Card `#131c31`）搭配微弱半透明細框線
- 電漿天藍強調色（Plasma Sky Blue `#38bdf8`）與磁層青色漸層（Magnetosphere Cyan `#06b6d4`）
- 狀態語義色：極光翡翠綠（`#10b981`）代表因次平衡與成功複製、太陽琥珀黃（`#f59e0b`）代表運算元與參數自訂髒狀態、緋紅閃焰（`#f43f5e`）代表物理邊界衝突

### Component Prompts

1. **方程式速算結果卡與 Physical Context Meter**：「生成一張深色科學極簡風格的物理方程式解算結果卡片，深靛藍底色（`#131c31`）配 `14px` 圓角與極細邊框，頂部有一條 `3px` 從天藍（`#38bdf8`）過渡到青色（`#06b6d4`）的漸層光條。左上角顯示大寫微標籤與標題，右上角排列三個等寬複製晶片按鈕（數值、帶單位、LaTeX）。中央以粗體等寬表格式數字顯示計算結果，右側緊接內嵌單位切換下拉選單與制度徽章。卡片底部以細虛線分隔，放置一個 `Physical Context Meter` 水平對數標尺，軌道上標示太陽風（靛藍 `#6366f1`）、磁層（青色 `#06b6d4`）與電離層（琥珀黃 `#f59e0b`）三個半透明色帶區間，並以一個帶天藍外框的白色圓點標示當前數值落點。」
2. **Formula Document 自訂運算工作台**：「設計一個雙軌輸入的物理公式建構工作台，頂部包含全域深色導覽列與三段式圓角分頁切換列。工作區上方配置一行式 LaTeX 快捷輸入條與『解析套用』實心天藍按鈕；下方為左側帶 `4px` 天藍實線的 `Formula Document` 互動預覽看板，右上角展示翡翠綠因次平衡狀態膠囊與復原重做按鈕，畫布內將物理量（天藍色）、常數（紫色）、運算元（琥珀黃）與直式上下分式槽位渲染為可點擊的圓角晶片，並在節點間顯示細長閃爍的藍色插入游標。」
3. **單位規格對照表與即時換算器**：「建立一個太空物理單位與常數查詢面板，包含圓角搜尋框與類別下拉篩選器。中央為具備凍結深色表頭（`#151d30`）的五欄規格對照表，列舉制度標籤、單位符號、等寬高亮的 SI 基準換算係數、常用情境說明與最小 `44px` 高度的『帶入計算』操作鈕。表格下方放置一個微凹深灰底色的即時單位換算器卡片，提供來源數值與雙向單位選擇器，並以大字號天藍色等寬數字呈現換算結果與倍率說明。」

### Incremental Iteration & Audit Notes

- **深淺主題一致性**：在 Stitch 中迭代畫面或擴充新分頁時，所有新增的表面與文字應優先對應 `css/base.css` 既有的語義化變數群組，以確保切換淺色實驗室模式（`#f8fafc`）時對比度同步維持 WCAG AA 以上水準。
- **程式碼樣式稽核備忘（Audit Notes）**：本次源碼掃描發現兩項純樣式層技術債，特此記錄供後續重構參考（本次僅萃取出 `DESIGN.md`，未修改原始程式碼）：
  1. `css/lookup-equations.css` 第 39 行與第 56 行引用了 `var(--transition-fast)`，但 `:root`（`css/base.css`）並未定義 `--transition-fast`，導致該屬性目前會無效回退。
  2. `css/builder.css`、`css/builder-cards.css` 與 `css/components.css` 中多次直接硬編碼 `#3b82f6`（分式與游標藍）與 `#a855f7`（常數紫），建議後續統一收斂至 `css/base.css` 的語義變數中。
