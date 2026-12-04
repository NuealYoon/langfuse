export const apiKeyExpirationOptions = [
  { value: "never", label: "만료 없음", days: null },
  { value: "30d", label: "30일", days: 30 },
  { value: "60d", label: "60일", days: 60 },
  { value: "90d", label: "90일", days: 90 },
  { value: "1y", label: "1년", days: 365 },
  { value: "custom", label: "날짜 직접 정하기…", days: null },
] as const;

export type ApiKeyExpirationPreset =
  (typeof apiKeyExpirationOptions)[number]["value"];
