// Prompt Studio 100 - Main App Logic
document.addEventListener("DOMContentLoaded", () => {
  const inputEl = document.getElementById("promptInput") || document.querySelector("textarea, input[type='text']");
  const outputEl = document.getElementById("promptOutput") || document.getElementById("result");
  const generateBtn = document.getElementById("generateBtn") || document.querySelector("button");
  const copyBtn = document.getElementById("copyBtn");
  const commandListEl = document.getElementById("commandList");

  // Render command chips if container exists
  if (commandListEl && typeof PROMPT_COMMANDS !== "undefined") {
    PROMPT_COMMANDS.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-chip";
      btn.textContent = `${item.cmd} - ${item.title}`;
      btn.addEventListener("click", () => {
        if (inputEl) {
          inputEl.value = item.cmd + " ";
          inputEl.focus();
        }
      });
      commandListEl.appendChild(btn);
    });
  }

  function buildPrompt(rawText) {
    const text = (rawText || "").trim();
    if (!text) return "";

    if (typeof PROMPT_COMMANDS !== "undefined") {
      for (const item of PROMPT_COMMANDS) {
        if (text.toLowerCase().startsWith(item.cmd)) {
          const subject = text.slice(item.cmd.length).trim() || "your subject";
          return item.template.replace("{subject}", subject);
        }
      }
    }
    return `${text}, ultra-detailed, cinematic lighting, sharp focus, balanced composition, 1080p high quality`;
  }

  if (generateBtn) {
    generateBtn.addEventListener("click", () => {
      const result = buildPrompt(inputEl ? inputEl.value : "");
      if (outputEl) {
        if ("value" in outputEl) {
          outputEl.value = result;
        } else {
          outputEl.textContent = result;
        }
      }
    });
  }

  if (copyBtn && outputEl) {
    copyBtn.addEventListener("click", () => {
      const textToCopy = "value" in outputEl ? outputEl.value : outputEl.textContent;
      if (!textToCopy) return;
      navigator.clipboard.writeText(textToCopy).then(() => {
        const oldText = copyBtn.textContent;
        copyBtn.textContent = "Copied!";
        setTimeout(() => (copyBtn.textContent = oldText), 1500);
      });
    });
  }

  // Register Service Worker for PWA support
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  }
});
