/**
 * js/builder-preview.js - 建構區即時 KaTeX 方程式預覽與計算結果面板渲染器
 */

class BuilderPreviewUI {
  constructor(builder) {
    this.builder = builder;
  }

  get app() {
    return this.builder.app;
  }

  get calculator() {
    return this.builder.calculator;
  }

  get interactiveFormulaContainer() {
    return this.builder.interactiveFormulaContainer;
  }

  get resultOutputBox() {
    return this.builder.resultOutputBox;
  }

  get previewCursorHint() {
    return this.builder.previewCursorHint;
  }

  get dimStatusBadge() {
    return this.builder.dimStatusBadge;
  }

  get mismatchWarningCard() {
    return this.builder.mismatchWarningCard;
  }

  get btnUndo() {
    return this.builder.btnUndo;
  }

  get btnRedo() {
    return this.builder.btnRedo;
  }

  updateEquationPreview() {
    if (!this.interactiveFormulaContainer) return;

    if (this.btnUndo) this.btnUndo.disabled = !this.calculator.canUndo();
    if (this.btnRedo) this.btnRedo.disabled = !this.calculator.canRedo();

    const isZh = this.app.currentLang === "zh";
    const dict = (typeof I18N !== "undefined" && I18N[this.app.currentLang]) || (typeof window !== "undefined" && window.dict) || {};
    const eqRep = this.calculator.generateEquationRepresentation();
    const curTarget = this.calculator.cursorTarget;

    this.interactiveFormulaContainer.innerHTML = "";

    const createCaretSlot = (target, isActive) => {
      const slot = document.createElement("div");
      slot.className = `formula-caret-slot ${isActive ? "active" : ""}`;
      slot.title = isZh ? "點擊切換插入游標至此" : "Click to place cursor here";
      slot.addEventListener("click", (e) => {
        e.stopPropagation();
        this.calculator.setCursorTarget(target);
        this.updateEquationPreview();
      });
      return slot;
    };

    const renderTokensSequence = (tokens, displayElements, scope, fracId, part, container) => {
      const isCurrentScope = curTarget.scope === scope && (scope === "root" || (curTarget.fractionId === fracId && curTarget.part === part));
      const activeIdx = isCurrentScope ? curTarget.index : -1;

      for (let i = 0; i <= tokens.length; i++) {
        const slotTarget = scope === "root"
          ? { scope: "root", index: i }
          : { scope: "fraction", fractionId: fracId, part, index: i };
        container.appendChild(createCaretSlot(slotTarget, activeIdx === i));

        if (i < tokens.length) {
          const t = tokens[i];
          const itemRep = displayElements && displayElements[i] ? displayElements[i] : null;

          if (t.type === "fraction") {
            const fracBlock = document.createElement("div");
            fracBlock.className = "formula-fraction-block";
            fracBlock.id = `formula-token-${t.id}`;

            // 分子槽位
            const numSlot = document.createElement("div");
            const isNumActive = curTarget.scope === "fraction" && curTarget.fractionId === t.id && curTarget.part === "numerator";
            numSlot.className = `fraction-slot fraction-numerator-slot ${t.numerator.length === 0 ? "empty" : ""} ${isNumActive ? "active-slot" : ""}`;
            numSlot.title = isZh ? "分式分子格 (點擊選取)" : "Fraction numerator slot (click to select)";

            if (t.numerator.length === 0) {
              const placeholder = document.createElement("span");
              placeholder.className = "fraction-slot-placeholder";
              placeholder.textContent = dict.fillNumerator;
              numSlot.appendChild(placeholder);
              numSlot.addEventListener("click", (e) => {
                e.stopPropagation();
                this.calculator.setCursorTarget({ scope: "fraction", fractionId: t.id, part: "numerator", index: 0 });
                this.updateEquationPreview();
              });
            } else {
              const numRep = itemRep && itemRep.numeratorRep ? itemRep.numeratorRep.displayElements : [];
              renderTokensSequence(t.numerator, numRep, "fraction", t.id, "numerator", numSlot);
            }

            // 分數線
            const fLine = document.createElement("div");
            fLine.className = "fraction-line";

            // 分母槽位
            const denSlot = document.createElement("div");
            const isDenActive = curTarget.scope === "fraction" && curTarget.fractionId === t.id && curTarget.part === "denominator";
            denSlot.className = `fraction-slot fraction-denominator-slot ${t.denominator.length === 0 ? "empty" : ""} ${isDenActive ? "active-slot" : ""}`;
            denSlot.title = isZh ? "分式分母格 (點擊選取)" : "Fraction denominator slot (click to select)";

            if (t.denominator.length === 0) {
              const placeholder = document.createElement("span");
              placeholder.className = "fraction-slot-placeholder";
              placeholder.textContent = dict.fillDenominator;
              denSlot.appendChild(placeholder);
              denSlot.addEventListener("click", (e) => {
                e.stopPropagation();
                this.calculator.setCursorTarget({ scope: "fraction", fractionId: t.id, part: "denominator", index: 0 });
                this.updateEquationPreview();
              });
            } else {
              const denRep = itemRep && itemRep.denominatorRep ? itemRep.denominatorRep.displayElements : [];
              renderTokensSequence(t.denominator, denRep, "fraction", t.id, "denominator", denSlot);
            }

            fracBlock.appendChild(numSlot);
            fracBlock.appendChild(fLine);
            fracBlock.appendChild(denSlot);
            container.appendChild(fracBlock);

          } else {
            const chip = document.createElement("div");
            chip.className = `formula-token-chip token-${t.type === "quantity" ? "qty" : t.type === "constant" ? "const" : t.type === "operator" ? "op" : "paren"}`;
            chip.title = `點擊定位第 #${i + 1} 項`;

            if (window.katex && itemRep && itemRep.latex) {
              try {
                window.katex.render(itemRep.latex, chip, { throwOnError: false });
              } catch (e) {
                chip.textContent = itemRep.label;
              }
            } else {
              chip.textContent = itemRep ? itemRep.label : t.type;
            }

            chip.addEventListener("click", (e) => {
              e.stopPropagation();
              const nextTarget = scope === "root"
                ? { scope: "root", index: i + 1 }
                : { scope: "fraction", fractionId: fracId, part, index: i + 1 };
              this.calculator.setCursorTarget(nextTarget);
              this.updateEquationPreview();

              const targetCard = document.getElementById(`term-card-${t.id}`);
              if (targetCard) {
                targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
                targetCard.style.outline = "2px solid var(--brand-primary)";
                setTimeout(() => { targetCard.style.outline = ""; }, 1200);
              }
            });

            container.appendChild(chip);
          }
        }
      }
    };

    if (this.calculator.tokens.length === 0) {
      this.interactiveFormulaContainer.classList.add("is-empty");
      this.interactiveFormulaContainer.classList.remove("is-overflow-fallback");
      this.interactiveFormulaContainer.style.height = "";
      const slot = createCaretSlot({ scope: "root", index: 0 }, true);
      const emptyHint = document.createElement("span");
      emptyHint.style.color = "var(--text-muted)";
      emptyHint.style.fontSize = "0.92rem";
      emptyHint.textContent = dict.emptyExpression;
      this.interactiveFormulaContainer.appendChild(slot);
      this.interactiveFormulaContainer.appendChild(emptyHint);
    } else {
      this.interactiveFormulaContainer.classList.remove("is-empty");
      const track = document.createElement("div");
      track.className = "builder-formula-track";
      renderTokensSequence(this.calculator.tokens, eqRep.displayElements, "root", null, null, track);
      this.interactiveFormulaContainer.appendChild(track);
      this.fitFormulaToContainer();
    }

    if (this.previewCursorHint) {
      const curLabel = isZh ? "📌 當前插入位置：" : "📌 Insertion Target: ";
      const hintTail = isZh ? "（點擊上方公式中任何間隙或符號前後即可切換插入游標）" : "(Click any gap or slot in formula to move cursor)";
      let posText = "";

      if (this.calculator.tokens.length === 0) {
        posText = isZh ? "最開頭（公式起點）" : "Formula Start";
      } else if (curTarget.scope === "fraction") {
        const partName = curTarget.part === "numerator" ? (dict.numeratorName || "分子") : (dict.denominatorName || "分母");
        const fracIndex = this.calculator.tokens.findIndex(t => t.id === curTarget.fractionId);
        const fracLabel = fracIndex >= 0 ? `#${fracIndex + 1}` : "";
        if (curTarget.index === 0) {
          posText = isZh ? `分式 ${fracLabel} 之【${partName}】開頭` : `Fraction ${fracLabel} [${partName}] start`;
        } else {
          posText = isZh ? `分式 ${fracLabel} 之【${partName}】第 ${curTarget.index} 格` : `Fraction ${fracLabel} [${partName}] slot ${curTarget.index}`;
        }
      } else {
        const total = this.calculator.tokens.length;
        if (curTarget.index === 0) {
          posText = isZh ? "最開頭（第 1 項之前）" : "At Beginning (Before #1)";
        } else if (curTarget.index >= total) {
          posText = isZh ? `末尾（接續第 ${total} 項之後）` : `At End (After item #${total})`;
        } else {
          posText = isZh ? `第 ${curTarget.index} 項與第 ${curTarget.index + 1} 項之間` : `Between item #${curTarget.index} & #${curTarget.index + 1}`;
        }
      }

      this.previewCursorHint.innerHTML = `
        <span>${curLabel}<span class="cursor-pos-badge">${posText}</span></span>
        <span style="color: var(--text-muted); font-size: 0.8rem;">${hintTail}</span>
      `;
    }

    if (!this.dimStatusBadge) {
      this.syncLiveResult();
      return;
    }
    if (this.app && this.app.modernUI) {
      this.app.modernUI.updateDimensionBadge();
      this.syncLiveResult();
      return;
    }

    try {
      if (this.calculator.tokens.length === 0) {
        this.dimStatusBadge.className = "dim-status-badge";
        this.dimStatusBadge.textContent = I18N[this.app.currentLang].dimReady;
        if (this.mismatchWarningCard) this.mismatchWarningCard.style.display = "none";
        return;
      }

      const res = this.calculator.compute();
      if (res && res.hasError) {
        this.dimStatusBadge.className = "dim-status-badge warning";
        this.dimStatusBadge.textContent = I18N[this.app.currentLang].dimMismatch;

        if (this.mismatchWarningCard) {
          this.mismatchWarningCard.style.display = "block";
          this.mismatchWarningCard.innerHTML = `
            <div class="mismatch-title">
              <span>⚠️</span>
              <span>${isZh ? res.warningTitleZh : res.warningTitleEn}</span>
            </div>
            <ul class="mismatch-list">
              ${res.mismatchDetails.map(d => `<li>${d}</li>`).join("")}
            </ul>
            <div class="mismatch-advice">
              ${isZh ? res.adviceZh : res.adviceEn}
            </div>
          `;
        }
      } else {
        this.dimStatusBadge.className = "dim-status-badge";
        const qName = (res && (res.quantityNameZh || res.quantityNameEn))
          ? (isZh ? res.quantityNameZh : (res.quantityNameEn || res.quantityNameZh))
          : (res && res.matchedQuantity ? (isZh ? res.matchedQuantity.nameZh : res.matchedQuantity.nameEn) : (isZh ? "無因次純量" : "Dimensionless"));
        this.dimStatusBadge.textContent = isZh ? `✓ 因次平衡：[${qName}]` : `✓ Balanced: [${qName}]`;
        if (this.mismatchWarningCard) this.mismatchWarningCard.style.display = "none";
      }
    } catch (e) {
      this.dimStatusBadge.className = "dim-status-badge warning";
      this.dimStatusBadge.textContent = e.message;
      if (this.mismatchWarningCard) this.mismatchWarningCard.style.display = "none";
    }
    this.syncLiveResult();
  }

  fitFormulaToContainer() {
    const container = this.interactiveFormulaContainer;
    if (!container || container.classList.contains("is-empty")) return;
    requestAnimationFrame(() => {
      const track = container.querySelector(".builder-formula-track");
      if (!track) return;
      track.style.transform = "";
      container.style.height = "";
      container.classList.remove("is-overflow-fallback");
      const availW = container.clientWidth - 20;
      const contentW = track.scrollWidth;
      const contentH = track.scrollHeight;
      if (availW <= 0 || contentW <= 0) return;
      if (contentW > availW) {
        const scale = Math.max(0.42, Math.min(1, availW / contentW));
        track.style.transform = `scale(${scale.toFixed(4)})`;
        container.style.height = `${Math.max(64, Math.ceil(contentH * scale) + 22)}px`;
        if (contentW * scale > availW + 2) container.classList.add("is-overflow-fallback");
      }
    });
  }

  syncLiveResult() {
    if (!this.calculator || this.calculator.tokens.length === 0) {
      this.renderResultBox(null);
      return;
    }
    const checked = document.querySelector("input[name='display-system']:checked");
    const sys = checked ? checked.value : "Space";
    try {
      const res = this.calculator.compute();
      if (res && res.hasError) {
        this.renderResultBox(res);
      } else {
        const formatted = typeof this.calculator.formatResult === "function" ? this.calculator.formatResult(sys) : res;
        this.renderResultBox(formatted || res);
      }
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
  }

  updateMobileDockedBar(res) {
    const valEl = document.getElementById("mobile-dock-val");
    const subEl = document.getElementById("mobile-dock-sub");
    const sysBtn = document.getElementById("btn-mobile-dock-sys");
    if (!valEl || !subEl) return;

    const isZh = this.app.currentLang === "zh";
    const dict = (typeof I18N !== "undefined" && I18N[this.app.currentLang]) || {};
    const checked = document.querySelector("input[name='display-system']:checked");
    const activeSys = (res && res.system) || (checked ? checked.value : "Space");
    if (sysBtn) sysBtn.textContent = `${activeSys} ▾`;

    valEl.classList.remove("is-error", "is-empty");
    if (!res) {
      valEl.textContent = "--";
      valEl.classList.add("is-empty");
      subEl.textContent = dict.builderDockEmptySub || (isZh ? "點選範例或符號以開始計算" : "Pick a preset or symbol to compute");
      return;
    }
    if (res.hasError) {
      valEl.classList.add("is-error");
      valEl.textContent = dict.builderDockError || (isZh ? "因次衝突" : "Dim Mismatch");
      subEl.textContent = (res.mismatchDetails && res.mismatchDetails[0]) || (isZh ? res.warningTitleZh : res.warningTitleEn);
      return;
    }

    const fmtVal = Math.abs(res.value) < 1e-3 || Math.abs(res.value) >= 1e5
      ? res.value.toExponential(4)
      : res.value.toLocaleString(undefined, { maximumFractionDigits: 4 });
    const rawSI = Math.abs(res.rawSI) < 1e-3 || Math.abs(res.rawSI) >= 1e5
      ? res.rawSI.toExponential(3)
      : res.rawSI.toLocaleString(undefined, { maximumFractionDigits: 3 });
    const unitLabel = isZh ? (res.unitLabelZh || res.unitLabel) : (res.unitLabelEn || res.unitLabel);
    const shortUnit = (unitLabel || "").split(" (")[0];
    const qName = isZh ? res.quantityNameZh : res.quantityNameEn;

    valEl.textContent = `${fmtVal} ${shortUnit}`.trim();
    subEl.textContent = `${qName} · SI: ${rawSI} ${res.baseUnitSI || ""}`.trim();
  }

  renderResultBox(res) {
    this.updateMobileDockedBar(res);
    if (!this.resultOutputBox) return;

    const isZh = this.app.currentLang === "zh";
    const dict = (typeof I18N !== "undefined" && I18N[this.app.currentLang]) || (typeof window !== "undefined" && window.dict) || {};

    if (!res) {
      this.resultOutputBox.innerHTML = `
        <div class="empty-state">
          ${dict.resultPlaceholder}
        </div>
      `;
      return;
    }

    if (res.hasError) {
      this.resultOutputBox.innerHTML = `
        <div class="mismatch-warning-card" style="margin-bottom: 0;">
          <div class="mismatch-title">
            <span>⚠️</span>
            <span>${isZh ? res.warningTitleZh : res.warningTitleEn}</span>
          </div>
          <ul class="mismatch-list">
            ${res.mismatchDetails.map(d => `<li>${d}</li>`).join("")}
          </ul>
          <div class="mismatch-advice">
            ${isZh ? res.adviceZh : res.adviceEn}
          </div>
        </div>
      `;
      return;
    }

    const formattedVal = Math.abs(res.value) < 1e-3 || Math.abs(res.value) >= 1e5
      ? res.value.toExponential(4)
      : res.value.toLocaleString(undefined, { maximumFractionDigits: 4 });

    const rawSIFormatted = Math.abs(res.rawSI) < 1e-3 || Math.abs(res.rawSI) >= 1e5
      ? res.rawSI.toExponential(4)
      : res.rawSI.toLocaleString(undefined, { maximumFractionDigits: 4 });

    let unitsListHtml = "";
    if (res.allUnits && res.allUnits.length > 0) {
      unitsListHtml = `
        <div class="alt-units-grid">
          ${res.allUnits.map(u => {
            const v = Math.abs(u.value) < 1e-3 || Math.abs(u.value) >= 1e5 ? u.value.toExponential(4) : u.value.toLocaleString(undefined, { maximumFractionDigits: 4 });
            const uName = isZh ? (u.labelZh || u.label) : (u.labelEn || u.label);
            return `
              <div class="alt-unit-pill ${u.system === res.system ? 'active' : ''}">
                <span class="unit-system">[${u.system}]</span>
                <span class="unit-val">${v}</span>
                <span class="unit-name" title="${uName}">${uName}</span>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    let groupsBreakdownHtml = "";
    if (res.groups && res.groups.length > 1) {
      groupsBreakdownHtml = `
        <div style="margin: 1rem 0; font-size: 0.85rem; border-top: 1px solid var(--border-color); padding-top: 0.75rem;">
          <div style="font-weight: 600; margin-bottom: 0.4rem; color: var(--text-secondary);">${dict.multContributions}</div>
          ${res.groups.map(g => {
            const signStr = g.sign === "-" ? "－ " : "＋ ";
            const valStr = Math.abs(g.valueSI) < 1e-3 || Math.abs(g.valueSI) >= 1e5 ? g.valueSI.toExponential(4) : g.valueSI.toLocaleString(undefined, { maximumFractionDigits: 4 });
            return `
              <div style="padding: 0.2rem 0; color: var(--text-muted);">
                ${signStr}${dict.termItem} #${g.groupIndex} (${g.symbolExpression}): <strong>${valStr}</strong> SI (${g.dimensionStr})
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    this.resultOutputBox.innerHTML = `
      <div class="result-main-grid">
        <div class="result-item-card primary">
          <div class="res-label">${dict.matchedQtyType}</div>
          <div class="res-value" style="font-size: 1.25rem;">
            ${isZh ? res.quantityNameZh : res.quantityNameEn}
          </div>
          <div class="res-sub">${dict.dimensionExpr} ${isZh ? (res.dimensionStrZh || res.dimensionStr) : (res.dimensionStrEn || res.dimensionStr)}</div>
        </div>

        <div class="result-item-card">
          <div class="res-label">${dict.computedValue} [${res.system}]</div>
          <div class="res-value">
            ${formattedVal}
          </div>
          <div class="res-sub">${isZh ? (res.unitLabelZh || res.unitLabel) : (res.unitLabelEn || res.unitLabel)}</div>
        </div>

        <div class="result-item-card">
          <div class="res-label">${dict.baseSIValue}</div>
          <div class="res-value" style="font-size: 1.15rem;">
            ${rawSIFormatted}
          </div>
          <div class="res-sub">${res.baseUnitSI}</div>
        </div>
      </div>

      ${unitsListHtml}
      ${groupsBreakdownHtml}
    `;
  }
}
