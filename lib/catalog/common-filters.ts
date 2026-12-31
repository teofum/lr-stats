export const COMMON_FILTER_IDS = {
  rating: "common-rating",
  date: "common-date",
  exportStatus: "common-export",
} as const;

const COMMON_FILTER_ID_SET = new Set<string>(Object.values(COMMON_FILTER_IDS));

export function isCommonFilterId(id: string): boolean {
  return COMMON_FILTER_ID_SET.has(id);
}
