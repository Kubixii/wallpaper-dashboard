import { Icon } from "./icon.model";

export interface CellPosition {
  col: number;
  row: number;
}

export interface DragOffset {
  x: number;
  y: number;
}

export const MISSING_ICON_KEY = "missing-icon" as const;

export enum CellContentType {
  SHORTCUT = "shortcut",
  FOLDER = "folder",
  WIDGET = "widget",
}

interface BaseCell {
  cell_id: string; // UUID
  position: CellPosition;
  dragOffset: DragOffset;
}

export interface ShortcutCell extends BaseCell {
  content_type: CellContentType.SHORTCUT;
  content_data: Icon;
}

export interface FolderCell extends BaseCell {
  content_type: CellContentType.FOLDER;
  content_data: Folder;
}

export interface WidgetCell extends BaseCell {
  content_type: CellContentType.WIDGET;
  content_data: null;
}

export interface EmptyCell extends BaseCell {
  content_type: null;
  content_data: null;
}

export type CellContent = Icon | Folder | null;

export type Cell = ShortcutCell | FolderCell | WidgetCell | EmptyCell;

export interface ZoneConfiguration {
  zone_id: string;
  x: number;
  y: number;
  zoneWidth: number;
  zoneHeight: number;
  cellWidth: number;
  cellHeight: number;
  cellsCount: number;
  cellGap: number;
  maxColumns: number;
  maxRows: number;
  cells: Cell[];
}

export interface DesktopConfiguration {
  layout_id: string;
  actualHeight: number;
  totalWidth: number;
  totalHeight: number;
  zones: ZoneConfiguration[];
}

export interface GenerateGridConfig {
  zoneWidth: number;
  zoneHeight: number;
  scale: number;
  cellWidth: number;
  cellHeight: number;
  gap: number;
}

export type Folder = ZoneConfiguration & {
  name: string;
};
