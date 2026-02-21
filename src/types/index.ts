export interface CellStyles {
  bold?: boolean;
  italic?: boolean;
}

export interface CellData {
  rawContent: string;
  displayedValue: string;
  styles?: CellStyles;
}

export type GridData = Record<string, CellData>;

export interface DependencyGraph {
  // Key is the cell that has a formula (e.g., "C1")
  // Value is an array of cells it depends on (e.g., ["A1", "B1"])
  [dependent: string]: string[];
}
