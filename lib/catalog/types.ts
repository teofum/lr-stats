export interface BreakdownEntry {
  name: string;
  count: number;
  /** Fraction of total images, 0..1 */
  share: number;
}

export interface CatalogStats {
  totalImages: number;
  cameras: BreakdownEntry[];
  lenses: BreakdownEntry[];
}
