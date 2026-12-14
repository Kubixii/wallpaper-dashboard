import { Component, Signal, computed, inject, input, model } from '@angular/core';

import { DesktopConfigService } from 'src/app/core/services/desktop-config.service';
import { Folder } from '@shared/desktop.model';
import { FolderCellService } from './folder-cell.service';
import { FolderModalComponent } from '../../folder-modal/folder-modal.component';
import { Icon } from '@shared/icon.model';

@Component({
  selector: 'app-folder-cell',
  imports: [],
  templateUrl: './folder-cell.component.html',
  styleUrl: './folder-cell.component.scss',
  host: {
    '(click)': 'openFolder($event)',
    '(mousedown)': 'onMouseDown($event)',
  },
})
export class FolderCellComponent {
  private startX = 0;
  private startY = 0;
  private readonly DRAG_THRESHOLD = 5;

  readonly folder = input.required<Folder>();

  readonly folderCellService = inject(FolderCellService);
  readonly desktopConfigService = inject(DesktopConfigService);

  readonly iconsThumbnail: Signal<string[]> = computed(() => {
    const { cells } = this.folder();
    return cells.slice(0, 3).map((cell) => (cell.content_data as Icon)?.iconBase64);
  });

  onMouseDown(event: MouseEvent): void {
    this.startX = event.clientX;
    this.startY = event.clientY;
  }

  openFolder(event: MouseEvent): void {
    if (event.ctrlKey) {
      return;
    }

    const diffX = Math.abs(event.clientX - this.startX);
    const diffY = Math.abs(event.clientY - this.startY);

    if (diffX > this.DRAG_THRESHOLD || diffY > this.DRAG_THRESHOLD) {
      return;
    }

    this.folderCellService.openFolder(
      this.folder,
      (event.target as HTMLElement).getBoundingClientRect(),
    );
  }
}
