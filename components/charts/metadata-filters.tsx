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
  cameraCounts?: Record<string, number> | null;
  lensCounts?: Record<string, number> | null;
  ranges: Record<ExifRangeKey, NumericRange | null>;
  onFilterCommit?: () => void;
}

export default function MetadataFilters({
  filterSetId,
  cameraOptions,
  lensOptions,
  cameraCounts,
  lensCounts,
  ranges,
  onFilterCommit,
}: MetadataFiltersProps) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      <CameraLensFilter
        filterSetId={filterSetId}
        propertyId="camera"
        label="Camera"
        options={cameraOptions}
        counts={cameraCounts}
      />
      <CameraLensFilter
        filterSetId={filterSetId}
        propertyId="lens"
        label="Lens"
        options={lensOptions}
        counts={lensCounts}
      />
      <div className="flex min-w-0 flex-col gap-2">
        {EXIF_RANGE_KEYS.map((key) => (
          <ExifRangeFilter
            key={key}
            filterSetId={filterSetId}
            rangeKey={key}
            range={ranges[key]}
            onFilterCommit={onFilterCommit}
          />
        ))}
      </div>
    </div>
  );
}
