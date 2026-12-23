// Prompt Studio 100 - Compatible App Logic
document.addEventListener("DOMContentLoaded", () => {
  const styles = (typeof PROMPT_COMMANDS !== "undefined" && Array.isArray(PROMPT_COMMANDS))
    ? PROMPT_COMMANDS
    : [
        { cmd: "/cinema", title: "Cinematic Drama", template: "{subject}, cinematic film still, dramatic depth" },
        { cmd: "/reel", title: "Viral Reels Look", template: "{subject}, vibrant vertical reel frame, crisp motion" },
        { cmd: "/portrait", title: "Clean Portrait", template: "{subject}, editorial portrait, natural skin texture" },
        { cmd: "/studio", title: "Fashion Studio", template: "{subject}, studio catalog shot, clean backdrop" }
      ];

  const findSelectByLabel = (text) => {
    for (const sel of document.querySelectorAll("select")) {
      const boxText = (sel.closest("div, section, label")?.innerText || sel.id || sel.name || "").toLowerCase();
      if (boxText.includes(text)) return sel;
    }
    return null;
  };

  const findFieldByLabel = (text) => {
    for (const el of document.querySelectorAll("textarea, input[type='text']")) {
      const boxText = (el.closest("div, section, label")?.innerText || el.placeholder || el.id || "").toLowerCase();
      if (boxText.includes(text)) return el;
    }
    return null;
  };

  const styleSelect = document.getElementById("styleSelect") || findSelectByLabel("choose a style") || document.querySelector("select");
  const subjectEl = document.getElementById("promptInput") || findFieldByLabel("what is in the image") || document.querySelector("textarea");
  const outfitEl = findFieldByLabel("outfit");
  const bgEl = findFieldByLabel("background");
  const lightingEl = findSelectByLabel("lighting");
  const angleEl = findSelectByLabel("camera angle");
  const poseEl = findFieldByLabel("pose");
  const ratioEl = findSelectByLabel("aspect ratio");
  const extraEl = findFieldByLabel("extra instructions");

  const generateBtn =
    document.getElementById("generateBtn") ||
    Array.from(document.querySelectorAll("button")).find((b) => /generate prompt/i.test(b.textContent || ""));
  const resetBtn = Array.from(document.querySelectorAll("button")).find((b) => /reset/i.test(b.textContent || ""));

  // Populate 01 - Choose a style
  if (styleSelect) {
    styleSelect.innerHTML = "";
    styles.forEach((item, idx) => {
      const opt = document.createElement("option");
      opt.value = String(idx);
      opt.textContent = `${item.title} (${item.cmd})`;
      styleSelect.appendChild(opt);
    });
  }

  // Output box (create if missing)
  let outputWrap = document.getElementById("psOutputWrap");
  if (!outputWrap && generateBtn && generateBtn.parentElement) {
    outputWrap = document.createElement("div");
    outputWrap.id = "psOutputWrap";
    outputWrap.style.marginTop = "16px";
    outputWrap.innerHTML = `
      <textarea id="promptOutput" rows="5" readonly style="width:100%;padding:12px;border-radius:12px;background:#141024;color:#fff;border:1px solid #5b46a8;"></textarea>
      <div style="display:flex;gap:8px;margin-top:8px;">
        <button type="button" id="copyBtn" style="padding:10px 14px;border-radius:10px;border:0;background:#7c5cff;color:#fff;font-weight:600;">Copy Prompt</button>
        <button type="button" id="favBtn" style="padding:10px 14px;border-radius:10px;border:1px solid #7c5cff;background:transparent;color:#fff;">Save Favorite</button>
      </div>
    `;
    generateBtn.parentElement.insertAdjacentElement("afterend", outputWrap);
  }

  const outputEl = document.getElementById("promptOutput");
  const copyBtn = document.getElementById("copyBtn");
  const favBtn = document.getElementById("favBtn");

  const storageKeyHistory = "ps100_history";
  const storageKeyFavs = "ps100_favorites";

  const readList = (key) => {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
  };
  const writeList = (key, list) => {
    try { localStorage.setItem(key, JSON.stringify(list.slice(0, 50))); } catch {}
  };

  const updateCounters = () => {
    const favs = readList(storageKeyFavs);
    for (const el of document.querySelectorAll("button, a, span")) {
      if (/favorites/i.test(el.textContent || "") && el.children.length === 0) {
        el.textContent = `Favorites ${favs.length}`;
      }
    }
  };

  const buildFinalPrompt = () => {
    const selectedStyle = styles[Number(styleSelect?.value || 0)] || styles[0];
    const subject = (subjectEl?.value || "").trim() || "a natural scene";
    const parts = [
      selectedStyle.template.replace("{subject}", subject),
      outfitEl?.value?.trim() ? `outfit: ${outfitEl.value.trim()}` : "",
      bgEl?.value?.trim() ? `background: ${bgEl.value.trim()}` : "",
      lightingEl?.value ? `lighting: ${lightingEl.value}` : "",
      angleEl?.value ? `camera: ${angleEl.value}` : "",
      poseEl?.value?.trim() ? `pose: ${poseEl.value.trim()}` : "",
      ratioEl?.value ? `aspect ratio: ${ratioEl.value}` : "",
      extraEl?.value?.trim() || "natural faces, no text, sharp focus, 1080p quality"
    ].filter(Boolean);
    return parts.join(", ");
  };

  // Info panel for Explore Styles / Favorites / History tabs
  let tabPanel = document.getElementById("psTabPanel");
  if (!tabPanel) {
    tabPanel = document.createElement("div");
    tabPanel.id = "psTabPanel";
    tabPanel.style.cssText = "display:none;margin:12px 0;padding:12px;border-radius:12px;background:#161229;color:#fff;border:1px solid #3c2f73;";
    (outputWrap || generateBtn?.parentElement)?.insertAdjacentElement("afterend", tabPanel);
  }

  const renderPanel = (mode) => {
    tabPanel.style.display = "block";
    if (mode === "styles") {
      tabPanel.innerHTML = `<strong>Explore Styles (${styles.length})</strong><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">` +
        styles.map((s, i) => `<button type="button" data-idx="${i}" class="ps-pick-style" style="padding:6px 10px;border-radius:8px;border:1px solid #6c52d4;background:#241c45;color:#fff;">${s.title}</button>`).join("") +
        `</div>`;
      tabPanel.querySelectorAll(".ps-pick-style").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (styleSelect) styleSelect.value = btn.dataset.idx;
          tabPanel.style.display = "none";
        });
      });
    } else if (mode === "favorites" || mode === "history") {
      const list = readList(mode === "favorites" ? storageKeyFavs : storageKeyHistory);
      tabPanel.innerHTML = `<strong>${mode === "favorites" ? "Favorites" : "History"} (${list.length})</strong>` +
        (list.length ? list.map((p) => `<div style="margin-top:8px;padding:8px;border-radius:8px;background:#0f0c1c;font-size:13px;">${p}</div>`).join("") : `<p style="margin-top:6px;opacity:.75;">এখনো কিছু সেভ হয়নি।</p>`);
    }
  };

  for (const el of document.querySelectorAll("button, a")) {
    const t = (el.textContent || "").trim().toLowerCase();
    if (t.startsWith("explore styles")) el.addEventListener("click", (e) => { e.preventDefault(); renderPanel("styles"); });
    if (t.startsWith("favorites")) el.addEventListener("click", (e) => { e.preventDefault(); renderPanel("favorites"); });
    if (t.startsWith("history")) el.addEventListener("click", (e) => { e.preventDefault(); renderPanel("history"); });
    if (t === "prompt maker") el.addEventListener("click", () => { tabPanel.style.display = "none"; });
  }

  generateBtn?.addEventListener("click", () => {
    const prompt = buildFinalPrompt();
    if (outputEl) outputEl.value = prompt;
    if (outputWrap) outputWrap.style.display = "block";
    const hist = readList(storageKeyHistory);
    hist.unshift(prompt);
    writeList(storageKeyHistory, hist);
  });

  resetBtn?.addEventListener("click", () => {
    [subjectEl, outfitEl, bgEl, poseEl, extraEl, outputEl].forEach((f) => { if (f) f.value = ""; });
  });

  copyBtn?.addEventListener("click", () => {
    if (!outputEl?.value) return;
    navigator.clipboard?.writeText(outputEl.value).then(() => {
      const old = copyBtn.textContent;
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = old), 1500);
    });
  });

  favBtn?.addEventListener("click", () => {
    if (!outputEl?.value) return;
    const favs = readList(storageKeyFavs);
    favs.unshift(outputEl.value);
    writeList(storageKeyFavs, favs);
    updateCounters();
  });

  updateCounters();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  }
});
