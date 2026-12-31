export const COMMON_FILTER_IDS = {
  rating: "common-rating",
  date: "common-date",
  exportStatus: "common-export",
  fileFormat: "common-file-format",
  colorLabel: "common-color-label",
  camera: "common-camera",
  lens: "common-lens",
  focalLength: "common-focal-length",
  aperture: "common-aperture",
  shutterSpeed: "common-shutter-speed",
  iso: "common-iso",
} as const;

const COMMON_FILTER_ID_SET = new Set<string>(Object.values(COMMON_FILTER_IDS));

export function isCommonFilterId(id: string): boolean {
  return COMMON_FILTER_ID_SET.has(id);
}
