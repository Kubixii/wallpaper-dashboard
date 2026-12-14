import { Injectable, Signal, inject } from '@angular/core';

import { DesktopConfigService } from 'src/app/core/services/desktop-config.service';
import { Folder } from '@shared/desktop.model';
import { FolderModalComponent } from '../../folder-modal/folder-modal.component';
import { PortalService } from 'src/app/core/components/portal/portal.service';

@Injectable({
  providedIn: 'root',
})
export class FolderCellService {
  private readonly portalService = inject(PortalService);
  private readonly desktopConfigService = inject(DesktopConfigService);

  openFolder(folder: Signal<Folder>, iconRect: DOMRect): void {
    const cellWidth = folder().cellWidth ?? 100;
    const cellHeight = folder().cellHeight ?? 100;
    const cellGap = folder().cellGap ?? 10;
    const cellsCount = folder().cellsCount ?? 1;
    const maxColumns = folder().maxColumns ?? 3;

    const cols = Math.max(1, Math.min(cellsCount, maxColumns));
    const rows = Math.ceil(cellsCount / cols);

    const padding = 32;
    const modalWidth = cols * cellWidth + (cols - 1) * cellGap + padding;
    const modalHeight = rows * cellHeight + (rows - 1) * cellGap + padding;

    const cellCenterX = iconRect.x + iconRect.width / 2;
    const cellCenterY = iconRect.y + iconRect.height / 2;

    let x = cellCenterX - modalWidth / 2;
    let y = cellCenterY - modalHeight / 2;

    const containerWidth =
      this.desktopConfigService.desktopConfig()?.totalWidth || window.innerWidth;
    const containerHeight =
      this.desktopConfigService.desktopConfig()?.totalHeight || window.innerHeight;
    const edgeMargin = 16;

    if (x < edgeMargin) {
      x = edgeMargin;
    } else if (x + modalWidth > containerWidth - edgeMargin) {
      x = containerWidth - edgeMargin - modalWidth;
    }

    if (y < edgeMargin) {
      y = edgeMargin;
    } else if (y + modalHeight > containerHeight - edgeMargin) {
      y = containerHeight - edgeMargin - modalHeight;
    }

    this.portalService.open({
      content: FolderModalComponent,
      context: {
        zone: folder,
        x: Math.round(x),
        y: Math.round(y),
        width: Math.round(modalWidth),
        height: Math.round(modalHeight),
      },
    });
  }
}
