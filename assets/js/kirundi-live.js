/**
 * Kirundi project pages: refresh the dataset figures from Hugging Face.
 * The numbers written in the page stay in place when the network fails.
 */
(function () {
  "use strict";

  const DATASET = "Ijwi-ry-Ikirundi-AI/Kirundi_Open_Speech_Dataset";

  /** Fetch a URL; resolves to null when it cannot be read, so the fallback stays. */
  async function read(url, format) {
    try {
      const response = await fetch(url);
      return response.ok ? await response[format]() : null;
    } catch {
      return null;
    }
  }

  async function refreshDownloads() {
    const target = document.getElementById("cs-downloads");
    if (!target) return;
    const dataset = await read("https://huggingface.co/api/datasets/" + DATASET, "json");
    if (dataset && dataset.downloads > 0) target.textContent = dataset.downloads.toLocaleString();
  }

  /** Some figures live inside translated copy, so look them up at paint time. */
  function paintSentences(total) {
    document.querySelectorAll(".live-sentences").forEach((target) => {
      target.textContent = total;
    });
  }

  async function refreshSentences() {
    const csv = await read("https://huggingface.co/datasets/" + DATASET + "/raw/main/metadata.csv", "text");
    if (csv === null) return;
    const rows = csv.split("\n").filter((line) => line.trim().length > 0).length - 1;
    const total = Math.max(0, rows).toLocaleString();
    paintSentences(total);
    // Switching language rewrites the copy with its default figure.
    const langToggle = document.getElementById("langToggle");
    if (langToggle) langToggle.addEventListener("click", () => paintSentences(total));
  }

  refreshDownloads();
  refreshSentences();
})();
