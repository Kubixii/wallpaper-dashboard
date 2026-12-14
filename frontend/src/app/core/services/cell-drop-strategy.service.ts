import { Cell, CellContentType, Folder, ZoneConfiguration } from '@shared/desktop.model';
import { DropContext, OpenedFolderData } from '../types';
import { Injectable, ModelSignal, WritableSignal, inject } from '@angular/core';

import { DesktopConfigService } from './desktop-config.service';

@Injectable({
  providedIn: 'root',
})
export class CellDropStrategyService {
  private readonly desktopConfigService = inject(DesktopConfigService);

  resolve({ draggedCell, targetCell, sourceFolder }: DropContext): () => void {
    if (!targetCell) {
      return () => this.handleReturnToOrigin(draggedCell, 'Upuszczono poza siatkę.');
    }

    if (targetCell.cell_id === draggedCell.cell_id) {
      return () => this.handleReturnToOrigin(draggedCell);
    }

    if (targetCell.content_type === CellContentType.SHORTCUT) {
      return () => this.handleReturnToOrigin(draggedCell, 'Komórka docelowa to skrót.');
    }

    if (targetCell.content_type === CellContentType.FOLDER) {
      return () => this.handleDropIntoFolder(draggedCell, targetCell, sourceFolder);
    }

    const isTargetEmpty = targetCell.content_type === null && targetCell.content_data === null;
    if (isTargetEmpty) {
      return () => this.handleMoveToEmptyCell(draggedCell, targetCell, sourceFolder);
    }

    return () => this.handleReturnToOrigin(draggedCell, 'Komórka docelowa jest zajęta.');
  }

  private handleMoveToEmptyCell(dragged: any, target: any, sourceFolder?: OpenedFolderData): void {
    target.content_type = dragged.content_type;
    target.content_data = dragged.content_data;

    this.clearSource(dragged, sourceFolder);
  }

  private handleDropIntoFolder(
    dragged: any,
    folderCell: any,
    sourceFolder?: OpenedFolderData,
  ): void {
    console.log(dragged);
    if (dragged.content_type === CellContentType.FOLDER) return;
    if (!folderCell.content_data) {
      folderCell.content_data = {};
    }
    if (!Array.isArray(folderCell.content_data.cells)) {
      folderCell.content_data.cells = [];
    }

    folderCell.content_data.cells.push({
      content_type: dragged.content_type,
      content_data: dragged.content_data,
    });

    folderCell.content_data.cellsCount = folderCell.content_data.cells.length;

    this.clearSource(dragged, sourceFolder);
  }

  private clearSource(dragged: any, sourceFolder?: OpenedFolderData): void {
    if (sourceFolder && Array.isArray(sourceFolder.zone.cells)) {
      const updatedCells = sourceFolder.zone.cells
        .filter((cell: Cell) => cell !== dragged && cell.content_data !== dragged.content_data)
        .map((cell: Cell, index: number) => ({ ...cell, cell_id: `${index}` }));

      this.desktopConfigService.setOpenedFolder({
        ...sourceFolder,
        zone: { ...sourceFolder.zone, cells: updatedCells },
      });

      this.saveUpdatedFolderConfig();

      return;
    }

    dragged.content_type = null;
    dragged.content_data = null;
  }

  private handleReturnToOrigin(dragged: any, message?: string): void {
    if (message) {
      console.warn(message);
    }
  }

  private saveUpdatedFolderConfig(): void {
    console.log('TO odpalone także kurwa');
    const config = this.desktopConfigService.desktopConfig();
    const folder = this.desktopConfigService.openedFolderZone();
    if (!config || !folder) return;

    this.desktopConfigService.setDesktopConfig({
      ...config,
      zones: config.zones.map((zone) => ({
        ...zone,
        cells: zone.cells.map((cell) => {
          if (
            cell.content_type === CellContentType.FOLDER &&
            cell.content_data.zone_id === folder.zone.zone_id
          ) {
            return {
              ...cell,
              content_data: {
                ...folder?.zone,
                name: cell.content_data.name,
              },
            };
          }
          return cell;
        }),
      })),
    });
  }

  handleReorderInsideFolder(updatedCells: Cell[]): void {
    console.log('TO odpalone');
    const currentFolder = this.desktopConfigService.openedFolderZone();
    if (!currentFolder) return;

    const reindexedCells = updatedCells.map((cell, index) => ({
      ...cell,
      cell_id: `TEST${Math.random()}`,
    }));

    this.desktopConfigService.setOpenedFolder({
      ...currentFolder,
      zone: {
        ...currentFolder.zone,
        cells: reindexedCells,
      },
    });

    const config = this.desktopConfigService.desktopConfig();
    if (!config) return;

    for (const zone of config.zones) {
      const folderCell = zone.cells.find(
        (cell) =>
          cell.content_type === CellContentType.FOLDER &&
          cell.content_data?.zone_id === currentFolder.zone.zone_id,
      );

      if (folderCell?.content_data) {
        (folderCell.content_data as Folder).cells = reindexedCells;
        (folderCell.content_data as Folder).cellsCount = reindexedCells.length;
        break;
      }
    }

    this.desktopConfigService.setDesktopConfig({ ...config });
  }
}
