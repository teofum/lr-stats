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
}

export const STOP_SCALES: Record<ExifRangeKey, StopScale> = {
  focalLength: {
    key: "focalLength",
    propertyId: "focalLength",
    label: "Focal length",
    toStop: (focalLength) => 3 * Math.log2(focalLength),
    fromStop: (stop) => 2 ** (stop / 3),
    format: (focalLength) =>
      `${focalLength < 10 ? Number(focalLength.toFixed(1)) : Math.round(focalLength)}mm`,
  },
  aperture: {
    key: "aperture",
    propertyId: "aperture",
    label: "Aperture",
    toStop: (aperture) => 6 * Math.log2(aperture),
    fromStop: (stop) => 2 ** (stop / 6),
    format: (aperture) => `f/${aperture.toFixed(1)}`,
  },
  shutterSpeed: {
    key: "shutterSpeed",
    propertyId: "shutterSpeed",
    label: "Shutter speed",
    // The catalog stores shutter speed as APEX = log2(1 / seconds).
    toStop: (apex) => 3 * apex,
    fromStop: (stop) => stop / 3,
    format: (apex) => {
      const seconds = 2 ** -apex;
      if (seconds < 0.999) {
        return `1/${Math.round(1 / seconds)}`;
      }
      if (seconds > 1.001) {
        return `${Number(seconds.toFixed(1))}s`;
      }
      return "1s";
    },
  },
  iso: {
    key: "iso",
    propertyId: "iso",
    label: "ISO",
    toStop: (iso) => 3 * Math.log2(iso / 100),
    fromStop: (stop) => 100 * 2 ** (stop / 3),
    format: (iso) => `${Math.round(iso)}`,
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
