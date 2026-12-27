((Reader) => {
  "use strict";

  if (!Reader || !Reader.rootEl) return;

  function parseBilingualTranscript(rawText) {
    if (!rawText || typeof rawText !== "string") {
      return { error: "The file is empty. Please choose a valid bilingual .txt file." };
    }

    const cleaned = rawText
      .replace(/^\uFEFF/, "")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .trim();

    if (!cleaned) {
      return { error: "The file is empty. Please choose a valid bilingual .txt file." };
    }

    const lines = cleaned.split("\n");
    const resultPairs = [];
    let enBuffer = [];
    let hiBuffer = [];
    let activeSide = null;

    function flushCurrentPair() {
      if (enBuffer.length > 0 && hiBuffer.length > 0) {
        resultPairs.push({
          en: enBuffer.join(" ").trim(),
          hi: hiBuffer.join(" ").trim()
        });
      }
      enBuffer = [];
      hiBuffer = [];
      activeSide = null;
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (/^English\s*:/i.test(line)) {
        if (enBuffer.length > 0 && hiBuffer.length > 0) {
          flushCurrentPair();
        } else if (enBuffer.length > 0 && hiBuffer.length === 0) {
          return {
            error: 'Format mismatch: Found two "English:" lines in a row without a "Hindi:" translation between them.'
          };
        }
        activeSide = "en";
        const enPart = line.replace(/^English\s*:\s*/i, "").trim();
        if (enPart) enBuffer.push(enPart);
      } else if (/^Hindi\s*:/i.test(line)) {
        if (enBuffer.length === 0) {
          return {
            error: 'Format mismatch: Found a "Hindi:" line without a preceding "English:" line.'
          };
        }
        activeSide = "hi";
        const hiPart = line.replace(/^Hindi\s*:\s*/i, "").trim();
        if (hiPart) hiBuffer.push(hiPart);
      } else {
        if (activeSide === "en") {
          enBuffer.push(line);
        } else if (activeSide === "hi") {
          hiBuffer.push(line);
        }
      }
    }

    if (enBuffer.length > 0 && hiBuffer.length > 0) {
      flushCurrentPair();
    } else if (enBuffer.length > 0 || hiBuffer.length > 0) {
      return {
        error: 'Format mismatch: The final entry is missing its matching "Hindi:" or "English:" line.'
      };
    }

    if (resultPairs.length === 0) {
      return {
        error: 'No valid "English:" and "Hindi:" pairs found. Please check your file format.'
      };
    }

    return { pairs: resultPairs };
  }

  Reader.parser = {
    parseBilingualTranscript
  };
})(window.BilingualReader);
