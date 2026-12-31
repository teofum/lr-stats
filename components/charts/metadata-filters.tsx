"use client";

import type {
  ExifRangeKey,
  NumericRange,
  PropertyOption,
} from "@/lib/catalog";
import CameraLensFilter from "./camera-lens-filter";
import ExifRangeFilter from "./exif-range-filter";

const EXIF_RANGE_KEYS: readonly ExifRangeKey[] = [
  "focalLength",
  "aperture",
  "shutterSpeed",
  "iso",
];

interface MetadataFiltersProps {
  filterSetId: string;
  cameraOptions: readonly PropertyOption[];
  lensOptions: readonly PropertyOption[];
  ranges: Record<ExifRangeKey, NumericRange | null>;
}

export default function MetadataFilters({
  filterSetId,
  cameraOptions,
  lensOptions,
  ranges,
}: MetadataFiltersProps) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      <CameraLensFilter
        filterSetId={filterSetId}
        propertyId="camera"
        label="Camera"
        options={cameraOptions}
      />
      <CameraLensFilter
        filterSetId={filterSetId}
        propertyId="lens"
        label="Lens"
        options={lensOptions}
      />
      <div className="min-w-0">
        <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Numeric EXIF
        </h3>
        <div className="flex flex-col">
          {EXIF_RANGE_KEYS.map((key) => (
            <ExifRangeFilter
              key={key}
              filterSetId={filterSetId}
              rangeKey={key}
              range={ranges[key]}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
