import { serverErrorMessagesKo } from "@/src/utils/serverErrorMessagesKo";

type PatternRule = { pattern: RegExp; slots: number[]; ko: string };

const normalize = (text: string) => text.replace(/\s+/g, " ").trim();

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const exactMessages = new Map<string, string>();
const patternRules: PatternRule[] = [];

for (const [en, ko] of serverErrorMessagesKo) {
  const source = normalize(en);
  const slots = [...source.matchAll(/\{(\d+)\}/g)].map((m) => Number(m[1]));
  if (slots.length === 0) {
    exactMessages.set(source, ko);
    continue;
  }
  const pattern = source
    .split(/\{\d+\}/)
    .map(escapeRegExp)
    .join("([\\s\\S]*?)");
  patternRules.push({ pattern: new RegExp(`^${pattern}$`), slots, ko });
}

patternRules.sort(
  (a, b) =>
    b.pattern.source.replace(/\(\[\\s\\S\]\*\?\)/g, "").length -
    a.pattern.source.replace(/\(\[\\s\\S\]\*\?\)/g, "").length,
);

export const translateServerError = (message: string): string => {
  const source = normalize(message);
  const exact = exactMessages.get(source);
  if (exact !== undefined) return exact;
  for (const rule of patternRules) {
    const match = rule.pattern.exec(source);
    if (!match) continue;
    const values = new Map<number, string>();
    rule.slots.forEach((slot, index) => {
      const value = match[index + 1] ?? "";
      values.set(slot, exactMessages.get(normalize(value)) ?? value);
    });
    return rule.ko.replace(
      /\{(\d+)\}/g,
      (_, slot: string) => values.get(Number(slot)) ?? "",
    );
  }
  return message;
};
