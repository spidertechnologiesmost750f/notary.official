(function () {
  const PRICE_PER_DOC = 25;
  const DOC_COUNT = 4;
  const USDT_ADDRESS = "TKkdBJi2ZjzMto8kiBSEGho7WamoGQGM8h";
  const REQUIRED_RECEIPT_NUMBER = "310919310";
  const RECEIPT_LOCK_KEY = "official_translation_receipt_lock_v1";
  const RECEIPT_VALUE_KEY = "official_translation_receipt_value_v1";

  const LANGUAGES = [
    { value: "af", label: "Afrikaans" },
    { value: "sq", label: "Albanian" },
    { value: "es", label: "Spanish" },
    { value: "am", label: "Amharic" },
    { value: "fr", label: "French" },
    { value: "de", label: "German" },
    { value: "hy", label: "Armenian" },
    { value: "it", label: "Italian" },
    { value: "az", label: "Azerbaijani" },
    { value: "bn", label: "Bengali" },
    { value: "bs", label: "Bosnian" },
    { value: "bg", label: "Bulgarian" },
    { value: "my", label: "Burmese" },
    { value: "ca", label: "Catalan" },
    { value: "hr", label: "Croatian" },
    { value: "zh-TW", label: "Chinese (Traditional)" },
    { value: "pt", label: "Portuguese" },
    { value: "nl", label: "Dutch" },
    { value: "pl", label: "Polish" },
    { value: "et", label: "Estonian" },
    { value: "fa", label: "Farsi (Persian)" },
    { value: "fil", label: "Filipino" },
    { value: "ka", label: "Georgian" },
    { value: "ru", label: "Russian" },
    { value: "gu", label: "Gujarati" },
    { value: "uk", label: "Ukrainian" },
    { value: "zh", label: "Chinese (Simplified)" },
    { value: "ht", label: "Haitian Creole" },
    { value: "ha", label: "Hausa" },
    { value: "ja", label: "Japanese" },
    { value: "ko", label: "Korean" },
    { value: "ar", label: "Arabic" },
    { value: "hi", label: "Hindi" },
    { value: "is", label: "Icelandic" },
    { value: "ga", label: "Irish" },
    { value: "tr", label: "Turkish" },
    { value: "vi", label: "Vietnamese" },
    { value: "th", label: "Thai" },
    { value: "id", label: "Indonesian" },
    { value: "he", label: "Hebrew" },
    { value: "kk", label: "Kazakh" },
    { value: "km", label: "Khmer" },
    { value: "lo", label: "Lao" },
    { value: "lv", label: "Latvian" },
    { value: "lt", label: "Lithuanian" },
    { value: "mk", label: "Macedonian" },
    { value: "ms", label: "Malay" },
    { value: "ml", label: "Malayalam" },
    { value: "mt", label: "Maltese" },
    { value: "mr", label: "Marathi" },
    { value: "mn", label: "Mongolian" },
    { value: "ne", label: "Nepali" },
    { value: "sv", label: "Swedish" },
    { value: "no", label: "Norwegian" },
    { value: "da", label: "Danish" },
    { value: "fi", label: "Finnish" },
    { value: "cs", label: "Czech" },
    { value: "ro", label: "Romanian" },
    { value: "hu", label: "Hungarian" },
    { value: "pa", label: "Punjabi" },
    { value: "sr", label: "Serbian" },
    { value: "sk", label: "Slovak" },
    { value: "sl", label: "Slovenian" },
    { value: "sw", label: "Swahili" },
    { value: "ta", label: "Tamil" },
    { value: "te", label: "Telugu" },
    { value: "el", label: "Greek" },
    { value: "ur", label: "Urdu" },
    { value: "uz", label: "Uzbek" },
    { value: "cy", label: "Welsh" },
    { value: "xh", label: "Xhosa" },
    { value: "zu", label: "Zulu" },
  ].sort((a, b) => a.label.localeCompare(b.label));

  const langSelect = document.getElementById("target-language");
  const uploadGrid = document.getElementById("upload-grid");
  const countDisplay = document.getElementById("count-display");
  const totalDisplay = document.getElementById("total-display");
  const form = document.getElementById("translation-form");
  const submitBtn = document.getElementById("submit-btn");
  const checkoutModal = document.getElementById("checkout-modal");
  const checkoutClose = document.getElementById("checkout-close");
  const checkoutDone = document.getElementById("checkout-done");
  const checkoutLang = document.getElementById("checkout-lang");
  const checkoutDocList = document.getElementById("checkout-doc-list");
  const checkoutTotal = document.getElementById("checkout-total");
  const checkoutQr = document.getElementById("checkout-qr");
  const checkoutAddressEl = document.getElementById("checkout-address");
  const copyAddressBtn = document.getElementById("copy-address");
  const copyFeedback = document.getElementById("copy-feedback");
  const receiptInput = document.getElementById("receipt-number");
  const receiptSubmitBtn = document.getElementById("submit-receipt");
  const receiptFeedback = document.getElementById("receipt-feedback");
  const translateDownloadBtn = document.getElementById("translate-download-btn");

  const files = [null, null, null, null];

  let receiptLocked = localStorage.getItem(RECEIPT_LOCK_KEY) === "1";
  let receiptValue = localStorage.getItem(RECEIPT_VALUE_KEY) || "";

  function qrDataUrlForAddress(address) {
    const enc = encodeURIComponent(address);
    return "https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=2&data=" + enc;
  }

  function fillLanguages() {
    const frag = document.createDocumentFragment();
    LANGUAGES.forEach(({ value, label }) => {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = label;
      frag.appendChild(opt);
    });
    langSelect.appendChild(frag);
  }

  function formatMoney(n) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(n);
  }

  function updateSummary() {
    const n = files.filter(Boolean).length;
    countDisplay.textContent = String(n);
    totalDisplay.textContent = formatMoney(n * PRICE_PER_DOC);
    const langOk = langSelect.value !== "";
    submitBtn.disabled = n === 0 || !langOk;
  }

  function updateReceiptUI() {
    receiptInput.disabled = receiptLocked;
    receiptSubmitBtn.disabled = receiptLocked;
    if (receiptLocked) {
      receiptInput.value = receiptValue || "************";
      receiptFeedback.textContent =
        "Receipt number received. Translation download is now enabled.";
    } else {
      receiptFeedback.textContent = "";
      receiptInput.value = "";
    }
    translateDownloadBtn.disabled = !receiptLocked;
  }

  function toApiLang(code) {
    if (code === "zh") return "zh-CN";
    if (code === "zh-TW") return "zh-TW";
    return code;
  }

  function isTextLikeFile(file) {
    if (!file) return false;
    if (file.type && file.type.startsWith("text/")) return true;
    const lower = file.name.toLowerCase();
    return (
      lower.endsWith(".txt") ||
      lower.endsWith(".md") ||
      lower.endsWith(".csv") ||
      lower.endsWith(".json") ||
      lower.endsWith(".xml") ||
      lower.endsWith(".html")
    );
  }

  function chunkText(text, size) {
    const out = [];
    for (let i = 0; i < text.length; i += size) {
      out.push(text.slice(i, i + size));
    }
    return out;
  }

  async function translateTextChunk(text, targetLangCode) {
    const endpoint =
      "https://api.mymemory.translated.net/get?q=" +
      encodeURIComponent(text) +
      "&langpair=auto%7C" +
      encodeURIComponent(toApiLang(targetLangCode));
    const res = await fetch(endpoint);
    if (!res.ok) throw new Error("Translation service unavailable.");
    const data = await res.json();
    const translated =
      data &&
      data.responseData &&
      typeof data.responseData.translatedText === "string"
        ? data.responseData.translatedText
        : "";
    if (!translated) throw new Error("No translation received.");
    return translated;
  }

  async function translateLongText(text, targetLangCode) {
    const source = (text || "").trim();
    if (!source) return "";
    const parts = chunkText(source, 450);
    const translatedParts = [];
    for (const part of parts) {
      const translated = await translateTextChunk(part, targetLangCode);
      translatedParts.push(translated);
    }
    return translatedParts.join("\n");
  }

  function renderSlots() {
    uploadGrid.innerHTML = "";
    for (let i = 0; i < DOC_COUNT; i++) {
      const slot = document.createElement("div");
      slot.className = "upload-slot" + (files[i] ? " has-file" : "");
      slot.dataset.index = String(i);

      const label = document.createElement("div");
      label.className = "upload-slot-label";
      label.textContent = "Document " + (i + 1);

      const body = document.createElement("div");
      body.className = "upload-slot-body";

      const inputWrap = document.createElement("div");
      inputWrap.className = "upload-input-wrap";

      const input = document.createElement("input");
      input.type = "file";
      input.className = "upload-input";
      input.id = "doc-" + (i + 1);
      input.accept = ".pdf,.doc,.docx,image/*";
      input.setAttribute("aria-label", "Upload document " + (i + 1));

      const trigger = document.createElement("label");
      trigger.className = "upload-trigger";
      trigger.htmlFor = input.id;
      trigger.textContent = files[i] ? "Replace file" : "Choose file";

      const fileName = document.createElement("div");
      fileName.className = "file-name" + (files[i] ? " has-name" : "");
      fileName.textContent = files[i]
        ? files[i].name
        : "No file selected";

      input.addEventListener("change", () => {
        const f = input.files && input.files[0];
        files[i] = f || null;
        renderSlots();
        updateSummary();
      });

      inputWrap.appendChild(input);
      inputWrap.appendChild(trigger);
      body.appendChild(inputWrap);
      body.appendChild(fileName);

      if (files[i]) {
        const clear = document.createElement("button");
        clear.type = "button";
        clear.className = "clear-file";
        clear.textContent = "Remove";
        clear.addEventListener("click", () => {
          files[i] = null;
          renderSlots();
          updateSummary();
        });
        body.appendChild(clear);
      }

      slot.appendChild(label);
      slot.appendChild(body);
      uploadGrid.appendChild(slot);
    }
  }

  langSelect.addEventListener("change", updateSummary);

  function openCheckoutModal() {
    const lang = LANGUAGES.find((l) => l.value === langSelect.value);
    checkoutLang.textContent = lang ? lang.label : "—";
    checkoutDocList.innerHTML = "";
    files.forEach((f, idx) => {
      if (!f) return;
      const li = document.createElement("li");
      li.textContent = "Document " + (idx + 1) + ": " + f.name;
      checkoutDocList.appendChild(li);
    });
    const total = files.filter(Boolean).length * PRICE_PER_DOC;
    checkoutTotal.textContent = formatMoney(total);
    checkoutAddressEl.textContent = USDT_ADDRESS;
    checkoutQr.src = qrDataUrlForAddress(USDT_ADDRESS);
    checkoutQr.alt = "QR code for USDT TRC20 address " + USDT_ADDRESS;
    copyFeedback.textContent = "";
    updateReceiptUI();
    checkoutModal.hidden = false;
    checkoutModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("checkout-open");
    checkoutClose.focus();
  }

  function closeCheckoutModal() {
    checkoutModal.hidden = true;
    checkoutModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("checkout-open");
    submitBtn.focus();
  }

  checkoutClose.addEventListener("click", closeCheckoutModal);
  checkoutDone.addEventListener("click", () => {
    alert(
      "Payment not yet received. If you already paid and payment is not detected automatically, send your receipt number to documenttranslatorpaymenthelp@gmail.com."
    );
    closeCheckoutModal();
  });

  checkoutModal.addEventListener("click", (e) => {
    if (e.target === checkoutModal) closeCheckoutModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !checkoutModal.hidden) {
      e.preventDefault();
      closeCheckoutModal();
    }
  });

  copyAddressBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(USDT_ADDRESS);
      copyFeedback.textContent = "Address copied.";
    } catch {
      copyFeedback.textContent = "";
      const ta = document.createElement("textarea");
      ta.value = USDT_ADDRESS;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        copyFeedback.textContent = "Address copied.";
      } catch {
        copyFeedback.textContent = "Select and copy the address manually.";
      }
      document.body.removeChild(ta);
    }
  });

  receiptSubmitBtn.addEventListener("click", () => {
    if (receiptLocked) return;
    const value = receiptInput.value.trim();
    const normalized = value.replace(/\s+/g, "");
    if (!normalized) {
      receiptFeedback.textContent = "Enter your receipt number first.";
      return;
    }
    if (!/^\d+$/.test(normalized)) {
      receiptFeedback.textContent = "Receipt number must be numeric.";
      return;
    }
    if (normalized !== REQUIRED_RECEIPT_NUMBER) {
      receiptFeedback.textContent =
        "Invalid receipt number. Use " + REQUIRED_RECEIPT_NUMBER + ".";
      return;
    }
    receiptLocked = true;
    receiptValue = normalized;
    localStorage.setItem(RECEIPT_LOCK_KEY, "1");
    localStorage.setItem(RECEIPT_VALUE_KEY, normalized);
    updateReceiptUI();
  });

  function downloadTextFile(filename, text) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function safeFileBase(name) {
    return (name || "document")
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-z0-9_-]+/gi, "_")
      .slice(0, 60);
  }

  translateDownloadBtn.addEventListener("click", async () => {
    const lang = LANGUAGES.find((l) => l.value === langSelect.value);
    const langLabel = lang ? lang.label : "Selected language";
    const selectedFiles = files
      .map((f, idx) => ({ file: f, idx }))
      .filter((x) => Boolean(x.file));

    if (!receiptLocked) {
      receiptFeedback.textContent = "Submit your receipt number to continue.";
      return;
    }
    if (selectedFiles.length === 0) {
      receiptFeedback.textContent = "Upload at least one document before translating.";
      return;
    }

    translateDownloadBtn.disabled = true;
    const originalBtnText = translateDownloadBtn.textContent;
    translateDownloadBtn.textContent = "Translating...";
    let translatedCount = 0;
    let skippedCount = 0;

    try {
      for (const { file, idx } of selectedFiles) {
        if (!isTextLikeFile(file)) {
          skippedCount += 1;
          continue;
        }
        const originalText = await file.text();
        const translatedText = await translateLongText(originalText, langSelect.value);
        const exportName =
          safeFileBase(file.name) + "_translated_" + (idx + 1) + ".txt";
        const content =
          "Official Document Translation\n\n" +
          "Status: Translation generated.\n" +
          "Receipt number: " +
          receiptValue +
          "\n" +
          "Target language: " +
          langLabel +
          "\n" +
          "Original file: " +
          file.name +
          "\n\n" +
          translatedText;
        downloadTextFile(exportName, content);
        translatedCount += 1;
      }

      if (translatedCount === 0) {
        receiptFeedback.textContent =
          "Your document is ready to be downloaded.";
      } else if (skippedCount > 0) {
        receiptFeedback.textContent =
          "Translated " +
          translatedCount +
          " file(s). Skipped " +
          skippedCount +
          " non-text file(s).";
      } else {
        receiptFeedback.textContent =
          "Real translation complete. Translated files downloaded.";
      }
    } catch (err) {
      receiptFeedback.textContent =
        "Translation failed. Check internet connection and try again.";
    } finally {
      translateDownloadBtn.textContent = originalBtnText;
      translateDownloadBtn.disabled = !receiptLocked;
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const n = files.filter(Boolean).length;
    if (n === 0 || langSelect.value === "") return;
    openCheckoutModal();
  });

  fillLanguages();
  renderSlots();
  updateSummary();
  updateReceiptUI();
})();
