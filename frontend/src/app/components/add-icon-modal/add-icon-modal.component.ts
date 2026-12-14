import { Cell, CellContentType } from '@shared/desktop.model';
import { Component, inject, signal } from '@angular/core';
import {
  MODAL_CONTEXT,
  MODAL_INSTANCE,
  PortalInstance,
} from 'src/app/core/components/portal/portal-context.provider';

import { AddIconModalContext } from './add-icon-modal.types';
import { Icon } from '@shared/icon.model';
import { IconsRegistryService } from 'src/app/core/services/icons-registry.service';
import { JsonPipe } from '@angular/common';
import { ModalComponent } from 'src/app/core/components/modal/modal.component';
import { ModalContentComponent } from 'src/app/core/components/modal-content/modal-content.component';
import { ShortcutCellComponent } from '../icon-types/shortcut-cell/shortcut-cell.component';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-add-icon-modal',
  imports: [ModalComponent, ModalContentComponent, ShortcutCellComponent],
  templateUrl: './add-icon-modal.component.html',
  styleUrl: './add-icon-modal.component.scss',
})
export class AddIconModalComponent {
  private readonly iconsRegistryService = inject(IconsRegistryService);
  readonly instance = inject<PortalInstance>(MODAL_INSTANCE);
  readonly context = inject<AddIconModalContext>(MODAL_CONTEXT);

  readonly iconList = toSignal(this.iconsRegistryService.getAvailableIcons());

  readonly selectedIcon = signal<Icon | null>(null);

  select(icon: Icon): void {
    this.selectedIcon.set(icon);
  }

  confirm(): void {
    this.context.targetCell.content_type = CellContentType.SHORTCUT;
    this.context.targetCell.content_data = this.selectedIcon();
    this.instance.resolve();
  }
}
