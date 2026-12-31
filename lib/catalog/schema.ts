/**
 * Lightroom Classic catalog schema constants used by the stats queries.
 *
 * See `lightroom/docs/schema.md` for the full database documentation.
 */
export const CATALOG_TABLES = {
  images: "Adobe_images",
  exif: "AgHarvestedExifMetadata",
  cameras: "AgInternedExifCameraModel",
  lenses: "AgInternedExifLens",
} as const;

/**
 * Tables required for the starter stats dashboard. If any of these are
 * missing, the uploaded file is not a Lightroom Classic catalog.
 */
export const REQUIRED_CATALOG_TABLES = [
  CATALOG_TABLES.images,
  CATALOG_TABLES.exif,
  CATALOG_TABLES.cameras,
  CATALOG_TABLES.lenses,
] as const;
