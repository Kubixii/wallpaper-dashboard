import { CellContent, CellContentType } from '@shared/desktop.model';
import { Component, input, signal } from '@angular/core';

import { FolderCellComponent } from '../icon-types/folder-cell/folder-cell.component';
import { Icon } from '@shared/icon.model';
import { ShortcutCellComponent } from '../icon-types/shortcut-cell/shortcut-cell.component';

@Component({
  selector: 'app-icon-wrapper',
  imports: [ShortcutCellComponent, FolderCellComponent],
  templateUrl: './icon-wrapper.component.html',
  styleUrl: './icon-wrapper.component.scss',
  host: {
    '[style.overflow]': "cellClicked()? 'visible' : 'hidden'",
  },
})
export class IconWrapperComponent {
  readonly cellData = input.required<CellContent>();
  readonly cellType = input.required<CellContentType | null>();
  readonly isPlaceholder = input<boolean>(false);

  readonly CellContentType = CellContentType;

  readonly cellClicked = signal<boolean>(false);
}
