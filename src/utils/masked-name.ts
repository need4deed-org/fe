const MASKED_WORD = /^[a-z]\*\*\*$/;

export function isMaskedName(name: string | null | undefined): boolean {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  return words.length > 0 && words.every((word) => MASKED_WORD.test(word));
}
