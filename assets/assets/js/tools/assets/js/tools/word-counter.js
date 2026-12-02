(() => {
  "use strict";

  const T = window.TextTools;
  if (!T) return;

  const input = document.getElementById("text-input");

  if (!input) return;

  const elements = {
    words: document.getElementById("words-count"),
    characters: document.getElementById("characters-count"),
    noSpaces: document.getElementById("no-spaces-count"),
    sentences: document.getElementById("sentences-count"),
    paragraphs: document.getElementById("paragraphs-count"),
    readingTime: document.getElementById("reading-time")
  };

  if (Object.values(elements).some(element => !element)) return;

  const hasLettersOrNumbers = /[\p{L}\p{N}]/u;

  const hasCJKorThai =
    /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\u0e00-\u0e7f]/u;

  function countWords(text) {
    if (!text.trim()) return 0;

    // Use word segmentation for languages without
    // conventional whitespace-based word boundaries.
    if (
      hasCJKorThai.test(text) &&
      typeof Intl.Segmenter === "function"
    ) {
      try {
        const segmenter = new Intl.Segmenter(undefined, {
          granularity: "word"
        });

        let count = 0;

        for (const part of segmenter.segment(text)) {
          if (part.isWordLike && hasLettersOrNumbers.test(part.segment)) {
            count++;
          }
        }

        return count;
      } catch (error) {
        // Use Unicode token fallback.
      }
    }

    const tokens =
      text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || [];

    return tokens.filter(token => hasLettersOrNumbers.test(token)).length;
  }

  function countGraphemes(text) {
    if (!text) return 0;

    if (typeof Intl.Segmenter === "function") {
      try {
        const segmenter = new Intl.Segmenter(undefined, {
          granularity: "grapheme"
        });

        return Array.from(segmenter.segment(text)).length;
      } catch (error) {
        // Use fallback.
      }
    }

    return Array.from(text).length;
  }

  function countSentences(text) {
    const cleanText = text.trim();

    if (!cleanText) return 0;

    const matches = cleanText.match(
      /[.!?؟۔]+(?:["'”’»)\]]*)/gu
    );

    return matches ? matches.length : 1;
  }

  function countParagraphs(text) {
    const cleanText = text.trim();

    if (!cleanText) return 0;

    return cleanText
      .split(/\n\s*\n+/u)
      .filter(paragraph => paragraph.trim().length > 0)
      .length;
  }

  function formatReadingTime(words) {
    if (words === 0) return "0 min";

    const minutes = Math.ceil(words / 200);

    return minutes === 1 ? "1 min" : `${minutes} min`;
  }

  function updateCounters() {
    const text = input.value;

    const words = countWords(text);
    const characters = countGraphemes(text);
    const charactersWithoutSpaces = countGraphemes(
      text.replace(/\s/gu, "")
    );

    const sentences = countSentences(text);
    const paragraphs = countParagraphs(text);

    elements.words.textContent = words.toLocaleString();
    elements.characters.textContent = characters.toLocaleString();
    elements.noSpaces.textContent =
      charactersWithoutSpaces.toLocaleString();

    elements.sentences.textContent = sentences.toLocaleString();
    elements.paragraphs.textContent = paragraphs.toLocaleString();

    elements.readingTime.textContent = formatReadingTime(words);
  }

  const debouncedUpdate = T.debounce(updateCounters, 150);

  input.addEventListener("input", debouncedUpdate);

  updateCounters();

  const year = document.getElementById("current-year");

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

})(); 
