import type {
  FilterOperator,
  MetricId,
  PropertyValueType,
} from "./query-types";
import { STOP_SCALES } from "./stop-scales";

export type JoinKey = "exif" | "camera" | "lens" | "attrs" | "develop";

const JOIN_ORDER: readonly JoinKey[] = [
  "exif",
  "camera",
  "lens",
  "attrs",
  "develop",
];

export const JOIN_CLAUSES: Record<JoinKey, string> = {
  exif: "LEFT JOIN AgHarvestedExifMetadata AS exif ON exif.image = image.id_local",
  camera:
    "LEFT JOIN AgInternedExifCameraModel AS camera ON camera.id_local = exif.cameraModelRef",
  lens: "LEFT JOIN AgInternedExifLens AS lens ON lens.id_local = exif.lensRef",
  attrs:
    "LEFT JOIN AgLibraryImageAttributes AS attrs ON attrs.image = image.id_local",
  develop:
    "LEFT JOIN Adobe_imageDevelopSettings AS develop ON develop.id_local = image.developSettingsIDCache",
};

/**
 * Build the deduplicated JOIN clause list for a set of registry join keys.
 * Camera/lens joins depend on the EXIF join, so include it automatically.
 */
export function joinKeysToSql(joinKeys: Iterable<JoinKey>): string {
  const needed = new Set<JoinKey>(joinKeys);
  if (needed.has("camera") || needed.has("lens")) {
    needed.add("exif");
  }
  return JOIN_ORDER.filter((key) => needed.has(key))
    .map((key) => JOIN_CLAUSES[key])
    .join("\n");
}

export interface PropertyOption {
  value: string;
  label: string;
}

export interface PropertyDefinition {
  id: string;
  label: string;
  description?: string;
  category: "exif" | "lightroom" | "edits";
  type: PropertyValueType;
  /** Whitelisted SQL expression using the aliases from JOIN_CLAUSES. */
  expression: string;
  joins: readonly JoinKey[];
  axisable: boolean;
  groupable: boolean;
  filterable: boolean;
  sort: "value" | "count";
  /** Fill missing timeline categories between min and max for this unit. */
  fillGaps?: "year" | "month" | "day";
  /** Optional display formatter for numeric category values. */
  formatValue?: (value: number) => string;
  options?: readonly PropertyOption[];
  optionsSource?: "static" | "distinct";
}

const YES_NO_OPTIONS: readonly PropertyOption[] = [
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
];

const RATING_OPTIONS: readonly PropertyOption[] = [
  { value: "0", label: "Unrated" },
  { value: "1", label: "1 star" },
  { value: "2", label: "2 stars" },
  { value: "3", label: "3 stars" },
  { value: "4", label: "4 stars" },
  { value: "5", label: "5 stars" },
];

const PICK_OPTIONS: readonly PropertyOption[] = [
  { value: "1", label: "Picked" },
  { value: "0", label: "Unflagged" },
  { value: "-1", label: "Rejected" },
];

const EXPORTED_OPTIONS: readonly PropertyOption[] = [
  { value: "true", label: "Exported" },
  { value: "false", label: "Not exported" },
];

const EDITED_OPTIONS: readonly PropertyOption[] = [
  { value: "true", label: "Edited" },
  { value: "false", label: "Not edited" },
];

const MONTH_OPTIONS: readonly PropertyOption[] = [
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

export const COLOR_LABEL_VALUES = {
  red: "Red",
  yellow: "Yellow",
  green: "Green",
  blue: "Blue",
  purple: "Purple",
  unlabeled: "None",
} as const;

const boolExpression = (sql: string) => `CASE WHEN ${sql} THEN 1 ELSE 0 END`;

export const PROPERTIES = {
  captureYear: {
    id: "captureYear",
    label: "Capture year",
    category: "exif",
    type: "number",
    expression: "exif.dateYear",
    joins: ["exif"],
    axisable: true,
    groupable: true,
    filterable: true,
    sort: "value",
    fillGaps: "year",
  },
  captureMonth: {
    id: "captureMonth",
    label: "Capture year and month",
    description: "YYYY-MM",
    category: "exif",
    type: "string",
    expression: "printf('%04d-%02d', exif.dateYear, exif.dateMonth)",
    joins: ["exif"],
    axisable: true,
    groupable: true,
    filterable: true,
    sort: "value",
    fillGaps: "month",
  },
  captureMonthOfYear: {
    id: "captureMonthOfYear",
    label: "Capture month",
    category: "exif",
    type: "number",
    expression: "exif.dateMonth",
    joins: ["exif"],
    axisable: false,
    groupable: true,
    filterable: false,
    sort: "value",
    options: MONTH_OPTIONS,
    optionsSource: "static",
  },
  captureDate: {
    id: "captureDate",
    label: "Capture date",
    category: "exif",
    type: "date",
    expression: "substr(image.captureTime, 1, 10)",
    joins: [],
    axisable: true,
    groupable: false,
    filterable: true,
    sort: "value",
    fillGaps: "day",
  },
  camera: {
    id: "camera",
    label: "Camera",
    category: "exif",
    type: "string",
    expression: "COALESCE(camera.value, 'Unknown')",
    joins: ["exif", "camera"],
    axisable: true,
    groupable: true,
    filterable: true,
    sort: "count",
    optionsSource: "distinct",
  },
  lens: {
    id: "lens",
    label: "Lens",
    category: "exif",
    type: "string",
    expression: "COALESCE(lens.value, 'Unknown')",
    joins: ["exif", "lens"],
    axisable: true,
    groupable: true,
    filterable: true,
    sort: "count",
    optionsSource: "distinct",
  },
  rating: {
    id: "rating",
    label: "Star rating",
    category: "lightroom",
    type: "number",
    expression: "COALESCE(image.rating, 0)",
    joins: [],
    axisable: true,
    groupable: true,
    filterable: true,
    sort: "value",
    options: RATING_OPTIONS,
    optionsSource: "static",
  },
  pick: {
    id: "pick",
    label: "Pick status",
    category: "lightroom",
    type: "number",
    expression: "image.pick",
    joins: [],
    axisable: false,
    groupable: true,
    filterable: true,
    sort: "value",
    options: PICK_OPTIONS,
    optionsSource: "static",
  },
  colorLabel: {
    id: "colorLabel",
    label: "Color label",
    category: "lightroom",
    type: "string",
    expression: "COALESCE(NULLIF(image.colorLabels, ''), 'None')",
    joins: [],
    axisable: true,
    groupable: true,
    filterable: true,
    sort: "count",
    optionsSource: "distinct",
  },
  fileFormat: {
    id: "fileFormat",
    label: "File format",
    category: "lightroom",
    type: "string",
    expression: "image.fileFormat",
    joins: [],
    axisable: true,
    groupable: true,
    filterable: true,
    sort: "count",
    optionsSource: "distinct",
  },
  exported: {
    id: "exported",
    label: "Exported",
    category: "lightroom",
    type: "boolean",
    expression: boolExpression("attrs.lastExportTimestamp > 0"),
    joins: ["attrs"],
    axisable: false,
    groupable: true,
    filterable: true,
    sort: "value",
    options: EXPORTED_OPTIONS,
    optionsSource: "static",
  },
  edited: {
    id: "edited",
    label: "Edited",
    category: "lightroom",
    type: "boolean",
    expression: boolExpression("develop.hasDevelopAdjustmentsEx = 1"),
    joins: ["develop"],
    axisable: false,
    groupable: true,
    filterable: true,
    sort: "value",
    options: EDITED_OPTIONS,
    optionsSource: "static",
  },
  iso: {
    id: "iso",
    label: "ISO",
    category: "exif",
    type: "number",
    expression: "exif.isoSpeedRating",
    joins: ["exif"],
    axisable: true,
    groupable: false,
    filterable: true,
    sort: "value",
    formatValue: STOP_SCALES.iso.format,
  },
  shutterSpeed: {
    id: "shutterSpeed",
    label: "Shutter speed",
    description: "APEX / log2(1/seconds)",
    category: "exif",
    type: "number",
    expression: "exif.shutterSpeed",
    joins: ["exif"],
    axisable: true,
    groupable: false,
    filterable: true,
    sort: "value",
    formatValue: STOP_SCALES.shutterSpeed.format,
  },
  aperture: {
    id: "aperture",
    label: "Aperture",
    description: "APEX (ApertureValue) = 2*log2(f-number)",
    category: "exif",
    type: "number",
    expression: "exif.aperture",
    joins: ["exif"],
    axisable: true,
    groupable: false,
    filterable: true,
    sort: "value",
    formatValue: STOP_SCALES.aperture.format,
  },
  focalLength: {
    id: "focalLength",
    label: "Focal length (mm)",
    category: "exif",
    type: "number",
    expression: "exif.focalLength",
    joins: ["exif"],
    axisable: true,
    groupable: false,
    filterable: true,
    sort: "value",
    formatValue: STOP_SCALES.focalLength.format,
  },
  hasMasks: {
    id: "hasMasks",
    label: "Has masks",
    category: "edits",
    type: "boolean",
    expression: boolExpression("develop.hasMasks = 1"),
    joins: ["develop"],
    axisable: false,
    groupable: true,
    filterable: true,
    sort: "value",
    options: YES_NO_OPTIONS,
    optionsSource: "static",
  },
  hasAIMasks: {
    id: "hasAIMasks",
    label: "Has AI masks",
    category: "edits",
    type: "boolean",
    expression: boolExpression("develop.hasAIMasks = 1"),
    joins: ["develop"],
    axisable: false,
    groupable: true,
    filterable: true,
    sort: "value",
    options: YES_NO_OPTIONS,
    optionsSource: "static",
  },
  aiDenoise: {
    id: "aiDenoise",
    label: "AI Denoise",
    category: "edits",
    type: "boolean",
    expression: boolExpression(
      "develop.text LIKE '%Denoise=Denoise%'",
    ),
    joins: ["develop"],
    axisable: false,
    groupable: true,
    filterable: true,
    sort: "value",
    options: YES_NO_OPTIONS,
    optionsSource: "static",
  },
  retouch: {
    id: "retouch",
    label: "Retouch / removal",
    category: "edits",
    type: "boolean",
    expression: boolExpression("develop.hasRetouch IS NOT NULL"),
    joins: ["develop"],
    axisable: false,
    groupable: true,
    filterable: true,
    sort: "value",
    options: YES_NO_OPTIONS,
    optionsSource: "static",
  },
  lensBlur: {
    id: "lensBlur",
    label: "Lens Blur",
    category: "edits",
    type: "boolean",
    expression: boolExpression("develop.hasLensBlur = 1"),
    joins: ["develop"],
    axisable: false,
    groupable: true,
    filterable: true,
    sort: "value",
    options: YES_NO_OPTIONS,
    optionsSource: "static",
  },
  pointColor: {
    id: "pointColor",
    label: "Point Color",
    category: "edits",
    type: "boolean",
    expression: boolExpression("develop.hasPointColor = 1"),
    joins: ["develop"],
    axisable: false,
    groupable: true,
    filterable: true,
    sort: "value",
    options: YES_NO_OPTIONS,
    optionsSource: "static",
  },
  hdr: {
    id: "hdr",
    label: "HDR edit mode",
    category: "edits",
    type: "boolean",
    expression: boolExpression("develop.isHdrEditMode = 1"),
    joins: ["develop"],
    axisable: false,
    groupable: true,
    filterable: true,
    sort: "value",
    options: YES_NO_OPTIONS,
    optionsSource: "static",
  },
  grayscale: {
    id: "grayscale",
    label: "Black & white",
    category: "edits",
    type: "boolean",
    expression: boolExpression("develop.grayscale = 1"),
    joins: ["develop"],
    axisable: false,
    groupable: true,
    filterable: true,
    sort: "value",
    options: YES_NO_OPTIONS,
    optionsSource: "static",
  },
} as const satisfies Record<string, PropertyDefinition>;

export type PropertyId = keyof typeof PROPERTIES;

export const PROPERTY_LIST: PropertyDefinition[] = Object.values(PROPERTIES);

export const AXIS_PROPERTIES = PROPERTY_LIST.filter((property) => property.axisable);
export const GROUP_PROPERTIES = PROPERTY_LIST.filter((property) => property.groupable);
export const FILTER_PROPERTIES = PROPERTY_LIST.filter((property) => property.filterable);

const CUSTOM_FILTER_EXCLUDED_IDS = new Set<string>([
  "captureYear",
  "captureMonth",
  "captureDate",
  "camera",
  "lens",
  "rating",
  "colorLabel",
  "exported",
  "focalLength",
  "aperture",
  "shutterSpeed",
  "iso",
]);

export const CUSTOM_FILTER_PROPERTIES = FILTER_PROPERTIES.filter(
  (property) => !CUSTOM_FILTER_EXCLUDED_IDS.has(property.id),
);

export function findProperty(propertyId: string): PropertyDefinition | undefined {
  return (PROPERTIES as Record<string, PropertyDefinition>)[propertyId];
}

export function getProperty(propertyId: string): PropertyDefinition {
  const property = findProperty(propertyId);
  if (!property) {
    throw new Error(`Unknown catalog property: ${propertyId}`);
  }
  return property;
}

export function operatorsForProperty(
  property: PropertyDefinition,
): FilterOperator[] {
  switch (property.type) {
    case "number":
    case "date":
      return [
        "eq",
        "neq",
        "gt",
        "gte",
        "lt",
        "lte",
        "between",
        "in",
        "notIn",
        "isSet",
        "isNotSet",
      ];
    case "boolean":
      return ["eq", "neq", "isSet", "isNotSet"];
    case "string":
    case "enum":
      return ["eq", "neq", "contains", "in", "notIn", "isSet", "isNotSet"];
  }
}

export function formatPropertyValue(
  property: PropertyDefinition,
  value: unknown,
): string {
  if (value === null || value === undefined || value === "") {
    return "Unknown";
  }
  if (property.options) {
    const lookup =
      property.type === "boolean"
        ? String(Boolean(Number(value)))
        : String(value);
    const option = property.options.find((entry) => entry.value === lookup);
    if (option) {
      return option.label;
    }
  }
  if (property.formatValue) {
    const numeric = typeof value === "number" ? value : Number(value);
    if (Number.isFinite(numeric)) {
      return property.formatValue(numeric);
    }
  }
  return String(value);
}

export interface MetricDefinition {
  id: MetricId;
  label: string;
  expression: string;
  joins: readonly JoinKey[];
  decimals: number;
}

export const METRICS: Record<MetricId, MetricDefinition> = {
  count: {
    id: "count",
    label: "Photo count",
    expression: "COUNT(*)",
    joins: [],
    decimals: 0,
  },
  avgRating: {
    id: "avgRating",
    label: "Average star rating",
    expression: "AVG(image.rating)",
    joins: [],
    decimals: 2,
  },
  exportedRatio: {
    id: "exportedRatio",
    label: "Exported ratio",
    expression:
      "AVG(CASE WHEN attrs.lastExportTimestamp > 0 THEN 1.0 ELSE 0.0 END)",
    joins: ["attrs"],
    decimals: 3,
  },
};

export const METRIC_LIST: MetricDefinition[] = Object.values(METRICS);

export function getMetric(metricId: string): MetricDefinition {
  const metric = (METRICS as Record<string, MetricDefinition>)[metricId];
  if (!metric) {
    throw new Error(`Unknown metric: ${metricId}`);
  }
  return metric;
}
