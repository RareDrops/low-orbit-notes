const WORDS_PER_MINUTE = 200;

export function estimateReadingTimeMinutes(text: string): number {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return 1;
  }

  const wordCount = trimmed.split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}
