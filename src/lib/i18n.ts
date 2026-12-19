/**
 * Small helper to declare admin labels in Arabic (default) with an English fallback.
 * Payload accepts `{ [lang]: string }` objects anywhere a label is expected.
 */
export const l = (ar: string, en: string) => ({ ar, en })
