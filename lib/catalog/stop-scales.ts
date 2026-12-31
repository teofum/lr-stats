import type { NumericRange } from "./facets";

export type ExifRangeKey = "focalLength" | "aperture" | "shutterSpeed" | "iso";

export interface StopScale {
  key: ExifRangeKey;
  propertyId: string;
  label: string;
  /** Convert an actual EXIF property value into a third-stop coordinate. */
  toStop: (value: number) => number;
  /** Convert a third-stop coordinate back into the actual query value. */
  fromStop: (stop: number) => number;
  /** Format an actual query/display value for the UI. */
  format: (value: number) => string;
  /** Optional custom range formatter (e.g. focal length unit handling). */
  formatRange?: (lowValue: number, highValue: number) => string;
}

/**
 * Coordinate mapping for discrete conventional value scales. Integer stops map
 * to entries in `levels` (sorted ascending); fractional coordinates are used
 * only to floor/ceil data bounds onto the scale.
 */
function coordinateFromLevels(levels: readonly number[], value: number): number {
  if (levels.length === 0) {
    return 0;
  }
  if (levels.length === 1) {
    return 0;
  }
  if (value <= levels[0]) {
    const step = levels[1] - levels[0];
    return step === 0 ? 0 : (value - levels[0]) / step;
  }
  const last = levels.length - 1;
  if (value >= levels[last]) {
    const step = levels[last] - levels[last - 1];
    return step === 0 ? last : last + (value - levels[last]) / step;
  }

  let low = 0;
  let high = last;
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2);
    if (levels[mid] <= value) {
      low = mid;
    } else {
      high = mid;
    }
  }
  const lowValue = levels[low];
  const highValue = levels[high];
  const tolerance = 1e-6 * Math.max(1, Math.abs(lowValue));
  if (Math.abs(value - lowValue) <= tolerance) {
    return low;
  }
  const highTolerance = 1e-6 * Math.max(1, Math.abs(highValue));
  if (Math.abs(value - highValue) <= highTolerance) {
    return high;
  }
  const span = highValue - lowValue;
  return span === 0 ? low : low + (value - lowValue) / span;
}

function valueFromLevels(levels: readonly number[], stop: number): number {
  const index = Math.round(stop);
  if (index < 0) {
    const step =
      levels.length > 1 ? levels[1] - levels[0] : 0;
    return levels[0] + index * step;
  }
  if (index >= levels.length) {
    const last = levels.length - 1;
    const step =
      levels.length > 1 ? levels[last] - levels[last - 1] : 0;
    return levels[last] + (index - last) * step;
  }
  return levels[index];
}

// Conventional photographic shutter speeds (<= 1/2s, denominators) and slow
// exposures (> 1/2s, seconds). Stored EXIF shutterSpeed is APEX = log2(1/s).
const SHUTTER_SLOW_SECONDS = [
  60, 50, 40, 30, 25, 20, 15, 13, 10, 8, 6, 5, 4, 3.2, 2.5, 2, 1.6, 1.3,
  1, 0.8, 0.6,
] as const;

const SHUTTER_FAST_DENOMINATORS = [
  2, 3, 4, 5, 6, 8, 10, 13, 15, 20, 25, 30, 40, 50, 60, 80, 100, 125, 160,
  200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 3200, 4000,
  5000, 6400, 8000, 10000, 12500, 16000, 20000, 25000, 32000, 40000, 50000,
  64000, 80000, 100000,
] as const;

const SHUTTER_APEX_LEVELS: readonly number[] = [
  // Slow exposures: seconds descending -> APEX ascending.
  ...SHUTTER_SLOW_SECONDS.map((seconds) => -Math.log2(seconds)),
  // 1/2s and faster: denominators ascending -> APEX ascending.
  ...SHUTTER_FAST_DENOMINATORS.map((denominator) => Math.log2(denominator)),
];

// Conventional photographic aperture f-numbers from f/1 through f/22.
const APERTURE_CONVENTIONAL_LEVELS = [
  1, 1.1, 1.2, 1.4, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3.2, 3.5, 4, 4.5, 5, 5.6,
  6.3, 7.1, 8, 9, 10, 11, 13, 14, 16, 18, 20, 22,
] as const;

// Stored aperture is EXIF ApertureValue (APEX) = 2 * log2(f-number).
// Below f/1 and above f/22 continue the geometric third-stop ladder.
const APERTURE_BELOW_STOPS = Array.from(
  { length: 12 },
  (_, index) => (-(12 - index)) / 3,
);
const APERTURE_COMMON_APEX = APERTURE_CONVENTIONAL_LEVELS.map(
  (fNumber) => 2 * Math.log2(fNumber),
);
const APERTURE_ABOVE_STOPS = Array.from(
  { length: 24 },
  (_, index) => (28 + index) / 3,
);
const APERTURE_APEX_LEVELS: readonly number[] = [
  ...APERTURE_BELOW_STOPS,
  ...APERTURE_COMMON_APEX,
  ...APERTURE_ABOVE_STOPS,
];

const ISO_CONVENTIONAL_LEVELS = [
  25, 32, 40, 50, 64, 80, 100, 125, 160, 200, 250, 320, 400, 500, 640, 800,
  1000, 1250, 1600, 2000, 3200, 4000, 5000, 6400, 8000, 10000, 12800, 16000,
  20000, 25600, 32000, 40000, 51200, 64000, 80000, 102400,
] as const;

// Fall back to true third-stop numbers outside the conventional ISO range.
const ISO_TRUE_BELOW = Array.from({ length: 16 }, (_, index) =>
  25 / 2 ** ((index + 1) / 3),
).reverse();
const ISO_TRUE_ABOVE = Array.from({ length: 16 }, (_, index) =>
  102400 * 2 ** ((index + 1) / 3),
);
const ISO_LEVELS: readonly number[] = [
  ...ISO_TRUE_BELOW,
  ...ISO_CONVENTIONAL_LEVELS,
  ...ISO_TRUE_ABOVE,
];

function formatShutterApex(apex: number): string {
  const seconds = 2 ** -apex;
  if (seconds > 0.5 + 1e-9) {
    return `${Number(seconds.toFixed(1))}s`;
  }
  return `1/${Math.round(1 / seconds)}`;
}

function formatFocalLengthNumber(focalLength: number): string {
  return focalLength < 10
    ? String(Number(focalLength.toFixed(1)))
    : String(Math.round(focalLength));
}

export const STOP_SCALES: Record<ExifRangeKey, StopScale> = {
  focalLength: {
    key: "focalLength",
    propertyId: "focalLength",
    label: "Focal length",
    toStop: (focalLength) => 3 * Math.log2(focalLength),
    fromStop: (stop) => 2 ** (stop / 3),
    format: (focalLength) => `${formatFocalLengthNumber(focalLength)}mm`,
    formatRange: (low, high) =>
      `${formatFocalLengthNumber(low)}–${formatFocalLengthNumber(high)}mm`,
  },
  aperture: {
    key: "aperture",
    propertyId: "aperture",
    label: "Aperture",
    toStop: (apex) => coordinateFromLevels(APERTURE_APEX_LEVELS, apex),
    fromStop: (stop) => valueFromLevels(APERTURE_APEX_LEVELS, stop),
    format: (apex) => {
      const fNumber = 2 ** (apex / 2);
      if (fNumber < 1 - 1e-6) {
        const truncated = Math.floor(fNumber * 100 + 1e-9) / 100;
        return `f/${truncated.toFixed(2)}`;
      }
      if (fNumber > 22 + 1e-6) {
        return `f/${Math.floor(fNumber + 1e-9)}`;
      }
      const conventional = APERTURE_CONVENTIONAL_LEVELS.find(
        (value) => Math.abs(2 * Math.log2(value) - apex) < 1e-4,
      );
      if (conventional !== undefined) {
        return Number.isInteger(conventional)
          ? `f/${conventional}`
          : `f/${conventional.toFixed(1)}`;
      }
      return `f/${Math.floor(fNumber + 1e-9)}`;
    },
  },
  shutterSpeed: {
    key: "shutterSpeed",
    propertyId: "shutterSpeed",
    label: "Shutter speed",
    toStop: (apex) => coordinateFromLevels(SHUTTER_APEX_LEVELS, apex),
    fromStop: (stop) => valueFromLevels(SHUTTER_APEX_LEVELS, stop),
    format: formatShutterApex,
  },
  iso: {
    key: "iso",
    propertyId: "iso",
    label: "ISO",
    toStop: (iso) => coordinateFromLevels(ISO_LEVELS, iso),
    fromStop: (stop) => valueFromLevels(ISO_LEVELS, stop),
    format: (iso) => {
      if (iso < 25 || iso > 102400) {
        return String(Number(iso.toFixed(1)));
      }
      return String(Math.round(iso));
    },
  },
};

export function getStopBounds(
  scale: StopScale,
  range: NumericRange,
): [number, number] {
  const min = Math.floor(scale.toStop(range.min));
  const max = Math.ceil(scale.toStop(range.max));
  return [Math.min(min, max), Math.max(min, max)];
}
