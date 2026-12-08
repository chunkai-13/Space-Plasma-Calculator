/**
 * js/tab-builder.js - 分頁一：自訂物理量建構區控制器主體
 * 協同模組：
 *   - js/builder-preview.js (BuilderPreviewUI: 即時 KaTeX 預覽、游標插入點、計算結果面板)
 *   - js/builder-cards-list.js (BuilderCardsListUI: 頂層卡片清單渲染與操作)
 *   - js/builder-cards-items.js (BuilderCardsItemsUI: 分式分子/分母子項目卡片渲染)
 */

class BuilderTabController {
  constructor(app) {
    this.app = app;
    this.calculator = app.calculator;

    this.previewUI = new BuilderPreviewUI(this);
    this.cardsListUI = new BuilderCardsListUI(this);
    this.cardsItemsUI = new BuilderCardsItemsUI(this);

    this.activePresetKey = null;
    this.isMobileAccordionOpen = false;
    this.isMobileSheetOpen = false;

    this.initDOM();
    this.bindEvents();
    this.updateMobileSummary();
    if (this.previewUI) this.previewUI.updateEquationPreview();

    if (typeof AppStateStore !== "undefined") {
      AppStateStore.subscribeKey("lang", () => {
        this.render();
      });
      AppStateStore.subscribeKey("activeTab", (tab) => {
        if (tab === "builder") {
          this.previewUI?.fitFormulaToContainer();
        } else {
          this.toggleMobileResultSheet(false);
        }
      });
    }
  }

  initDOM() {
    this.termsContainer = document.getElementById("terms-container");
    this.btnAddQty = document.getElementById("btn-add-qty");
    this.btnAddConst = document.getElementById("btn-add-const");
    this.btnAddFraction = document.getElementById("btn-add-fraction");
    this.btnAddOpenParen = document.getElementById("btn-add-open-paren");
    this.btnAddCloseParen = document.getElementById("btn-add-close-paren");
    this.btnClearTerms = document.getElementById("btn-clear-terms");
    this.btnEqual = document.getElementById("btn-equal");
    this.btnUndo = document.getElementById("btn-undo");
    this.btnRedo = document.getElementById("btn-redo");
    this.resultOutputBox = document.getElementById("result-output-box");
    this.sysRadios = document.querySelectorAll("input[name='display-system']");
    this.interactiveFormulaContainer = document.getElementById("interactive-formula-container");
    this.dimStatusBadge = document.getElementById("dim-status-badge");
    this.mismatchWarningCard = document.getElementById("mismatch-warning-card");
    this.previewCursorHint = document.getElementById("preview-cursor-hint");
    this.btnCollapseAll = document.getElementById("btn-collapse-all");
    this.controlPanelEl = document.getElementById("builder-control-panel");
    this.accordionToggleEl = document.getElementById("builder-accordion-toggle");
    this.accordionActionLabelEl = document.getElementById("builder-accordion-action-label");
    this.summaryDotEl = document.getElementById("builder-summary-dot");
    this.summaryTextEl = document.getElementById("builder-summary-text");
    this.resultCardEl = document.getElementById("builder-result-card");
    this.sheetBackdropEl = document.getElementById("builder-sheet-backdrop");
    this.btnCloseSheet = document.getElementById("btn-close-builder-sheet");
    this.btnDockSys = document.getElementById("btn-mobile-dock-sys");
    this.btnDockExpand = document.getElementById("btn-mobile-dock-expand");
    this.dockExpandLabelEl = document.getElementById("mobile-dock-expand-label");
    this.mobileDockBarEl = document.getElementById("builder-mobile-result-bar");
  }

  bindEvents() {
    // 全部收合 / 展開按鈕
    if (this.btnCollapseAll) {
      this.btnCollapseAll.addEventListener("click", () => {
        this.cardsListUI.toggleCollapseAll();
      });
    }

    // 清空全部
    if (this.btnClearTerms) {
      this.btnClearTerms.addEventListener("click", () => {
        this.activePresetKey = null;
        document.querySelectorAll("#section-builder .preset-btn").forEach(b => b.classList.remove("active"));
        this.calculator.clear();
        this.renderTermsList();
        this.renderResultBox(null);
        this.updateMobileSummary();
        this.toggleMobileResultSheet(false);
      });
    }

    // 執行計算
    if (this.btnEqual) {
      this.btnEqual.addEventListener("click", () => {
        try {
          const res = this.calculator.compute();
          this.renderResultBox(res);
        } catch (err) {
          this.renderResultBox({
            hasError: true,
            warningTitleZh: "運算評估異常",
            warningTitleEn: "Evaluation Error",
            mismatchDetails: [err.message],
            adviceZh: "請檢查算式結構是否有未閉合括號或非法組合。",
            adviceEn: "Please check your formula syntax and bracket balance."
          });
        }
      });
    }

    // 上一步 (Undo)
    if (this.btnUndo) {
      this.btnUndo.addEventListener("click", () => {
        if (this.calculator.undo()) {
          this.renderTermsList();
          this.updateEquationPreview();
          if (this.app.modernUI) this.app.modernUI.syncToLatexInput();
        }
      });
    }

    // 下一步 (Redo)
    if (this.btnRedo) {
      this.btnRedo.addEventListener("click", () => {
        if (this.calculator.redo()) {
          this.renderTermsList();
          this.updateEquationPreview();
          if (this.app.modernUI) this.app.modernUI.syncToLatexInput();
        }
      });
    }

    // 制度切換
    if (this.sysRadios) {
      this.sysRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
          const sys = e.target.value;
          const res = this.calculator.formatResult(sys);
          this.renderResultBox(res);
        });
      });
    }

    // 經典預設範例
    document.querySelectorAll(".preset-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const presetKey = btn.getAttribute("data-preset");
        this.loadPreset(presetKey);
      });
    });

    // Mobile M1 摺疊範例列與 M3 底部結果條互動
    this.accordionToggleEl?.addEventListener("click", () => this.toggleMobileAccordion());
    this.btnDockExpand?.addEventListener("click", () => this.toggleMobileResultSheet());
    this.btnCloseSheet?.addEventListener("click", () => this.toggleMobileResultSheet(false));
    this.sheetBackdropEl?.addEventListener("click", () => this.toggleMobileResultSheet(false));
    this.btnDockSys?.addEventListener("click", () => this.cycleDisplaySystem());
    window.addEventListener("resize", () => this.previewUI?.fitFormulaToContainer());

    // 鍵盤快捷鍵 (Command/Ctrl + Z / Shift+Z / Y)
    window.addEventListener("keydown", (e) => {
      // 若當前焦點在文字輸入框或文字區域中，允許原生文字撤銷/重做，不攔截預設事件
      const targetTag = e.target ? e.target.tagName : "";
      if (targetTag === "INPUT" || targetTag === "TEXTAREA" || (e.target && e.target.isContentEditable)) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && !e.altKey) {
        if (e.key.toLowerCase() === "z") {
          e.preventDefault();
          if (e.shiftKey) {
            if (this.calculator.redo()) {
              this.renderTermsList();
              this.updateEquationPreview();
              if (this.app.modernUI) this.app.modernUI.syncToLatexInput();
            }
          } else {
            if (this.calculator.undo()) {
              this.renderTermsList();
              this.updateEquationPreview();
              if (this.app.modernUI) this.app.modernUI.syncToLatexInput();
            }
          }
        } else if (e.key.toLowerCase() === "y") {
          e.preventDefault();
          if (this.calculator.redo()) {
            this.renderTermsList();
            this.updateEquationPreview();
            if (this.app.modernUI) this.app.modernUI.syncToLatexInput();
          }
        }
      }
    });
  }

  loadPresetFormula(presetKey) {
    this.loadPreset(presetKey);
  }

  loadPreset(presetKey) {
    this.activePresetKey = presetKey;
    document.querySelectorAll("#section-builder .preset-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-preset") === presetKey);
    });

    if (typeof this.calculator.loadPreset === "function") {
      this.calculator.loadPreset(presetKey);
    }

    this.renderTermsList();
    this.updateEquationPreview();
    try {
      const res = this.calculator.compute();
      this.renderResultBox(res);
    } catch (_) {}

    if (this.app.modernUI) {
      this.app.modernUI.syncToLatexInput();
      this.app.modernUI.updateDimensionBadge();
    }
    this.updateMobileSummary();
    if (window.innerWidth <= 768) {
      this.toggleMobileAccordion(false);
    }
  }

  toggleMobileAccordion(forceState) {
    this.isMobileAccordionOpen = typeof forceState === "boolean" ? forceState : !this.isMobileAccordionOpen;
    this.accordionToggleEl?.setAttribute("aria-expanded", String(this.isMobileAccordionOpen));
    this.controlPanelEl?.classList.toggle("is-expanded", this.isMobileAccordionOpen);
    this.updateMobileSummary();
  }

  toggleMobileResultSheet(forceState) {
    this.isMobileSheetOpen = typeof forceState === "boolean" ? forceState : !this.isMobileSheetOpen;
    this.resultCardEl?.classList.toggle("is-mobile-sheet-open", this.isMobileSheetOpen);
    this.sheetBackdropEl?.classList.toggle("is-open", this.isMobileSheetOpen);
    this.mobileDockBarEl?.classList.toggle("is-sheet-open", this.isMobileSheetOpen);
    this.btnDockExpand?.setAttribute("aria-expanded", String(this.isMobileSheetOpen));
    const isZh = this.app.currentLang === "zh";
    const dict = (typeof I18N !== "undefined" && I18N[this.app.currentLang]) || {};
    if (this.dockExpandLabelEl) {
      this.dockExpandLabelEl.textContent = this.isMobileSheetOpen
        ? (dict.builderDockCollapse || (isZh ? "收合" : "Hide"))
        : (dict.builderDockExpand || (isZh ? "詳細" : "Details"));
    }
  }

  cycleDisplaySystem() {
    const order = ["Space", "SI", "CGS"];
    const checked = document.querySelector("input[name='display-system']:checked");
    const cur = checked ? checked.value : "Space";
    const next = order[(order.indexOf(cur) + 1) % order.length];
    const targetRadio = document.querySelector(`input[name='display-system'][value='${next}']`);
    if (targetRadio) targetRadio.checked = true;
    this.previewUI?.syncLiveResult();
  }

  updateMobileSummary() {
    const isZh = this.app.currentLang === "zh";
    const dict = (typeof I18N !== "undefined" && I18N[this.app.currentLang]) || {};
    const hasTokens = this.calculator && this.calculator.tokens && this.calculator.tokens.length > 0;
    if (this.summaryTextEl) {
      if (this.activePresetKey && dict[this.activePresetKey]) {
        this.summaryTextEl.textContent = `${dict[this.activePresetKey]} · LaTeX`;
      } else if (hasTokens) {
        this.summaryTextEl.textContent = isZh ? `自訂公式 (${this.calculator.tokens.length} 項) · LaTeX` : `Custom (${this.calculator.tokens.length} terms) · LaTeX`;
      } else {
        this.summaryTextEl.textContent = dict.builderMobileSummaryEmpty || (isZh ? "尚未選擇範例 · LaTeX" : "No preset selected · LaTeX");
      }
    }
    this.summaryDotEl?.classList.toggle("is-active", hasTokens);
    if (this.accordionActionLabelEl) {
      this.accordionActionLabelEl.textContent = this.isMobileAccordionOpen
        ? (dict.mobileFilterCollapse || (isZh ? "收合" : "Hide"))
        : (dict.builderPresetToggle || (isZh ? "範例" : "Presets"));
    }
  }

  // 委派介面：保持對外與其他分頁呼叫契約 100% 相容
  updateEquationPreview() {
    this.updateHistoryButtons();
    return this.previewUI.updateEquationPreview();
  }

  updateHistoryButtons() {
    if (this.btnUndo) this.btnUndo.disabled = !this.calculator.canUndo();
    if (this.btnRedo) this.btnRedo.disabled = !this.calculator.canRedo();
  }

  render() {
    this.renderTermsList();
    if (this.previewUI) {
      this.previewUI.updateEquationPreview();
    }
    this.updateMobileSummary();
  }

  renderResultBox(res) {
    this.updateHistoryButtons();
    return this.previewUI.renderResultBox(res);
  }

  renderTermsList() {
    this.updateHistoryButtons();
    this.updateMobileSummary();
    return this.cardsListUI.renderTermsList();
  }

  renderSubItemCard(subTerm, subIndex, list, part, parentFrac, container) {
    return this.cardsItemsUI.renderSubItemCard(subTerm, subIndex, list, part, parentFrac, container);
  }
}
