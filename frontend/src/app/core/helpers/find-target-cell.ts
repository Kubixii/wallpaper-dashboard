import { Cell, ZoneConfiguration } from '@shared/desktop.model';

import { Point } from '@angular/cdk/drag-drop';

export function findTargetCellHelper(
  dropPoint: Point,
  zones: ZoneConfiguration[] | undefined,
  isFolder?: boolean,
): Cell | null {
  if (!zones || zones.length === 0) {
    return null;
  }

  const targetZone = isFolder
    ? zones[0]
    : zones.find(
        (zone) =>
          dropPoint.x >= zone.x &&
          dropPoint.x <= zone.x + zone.zoneWidth &&
          dropPoint.y >= zone.y &&
          dropPoint.y <= zone.y + zone.zoneHeight,
      );

  if (!targetZone) return null;

  const originX = isFolder ? 0 : targetZone.x;
  const originY = isFolder ? 0 : targetZone.y;

  const relativeX = dropPoint.x - originX;
  const relativeY = dropPoint.y - originY;

  if (relativeX < 0 || relativeY < 0) {
    return null;
  }

  const totalCellWidth = targetZone.cellWidth + targetZone.cellGap;
  const totalCellHeight = targetZone.cellHeight + targetZone.cellGap;

  const colIndex = Math.floor(relativeX / totalCellWidth);
  const rowIndex = Math.floor(relativeY / totalCellHeight);

  if (colIndex >= targetZone.maxColumns) return null;

  const totalRows = Math.ceil(targetZone.cellsCount / targetZone.maxColumns);
  if (rowIndex >= totalRows) return null;

  const xInsideCell = relativeX % totalCellWidth;
  const yInsideCell = relativeY % totalCellHeight;

  const flatIndex = rowIndex * targetZone.maxColumns + colIndex;
  if (flatIndex >= targetZone.cellsCount) {
    return null;
  }

  return targetZone.cells[flatIndex] || null;
}
