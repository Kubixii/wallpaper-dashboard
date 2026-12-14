import { BehaviorSubject, switchMap, tap } from 'rxjs';
import { Component, inject, signal } from '@angular/core';
import {
  MODAL_INSTANCE,
  PortalInstance,
} from 'src/app/core/components/portal/portal-context.provider';

import { ButtonDirective } from 'src/app/core/directives/button/button.directive';
import { ConfirmationModalComponent } from 'src/app/core/components/confirmation-modal/confirmation-modal.component';
import { IMAGES } from 'src/app/core/constants/images';
import { Icon } from '@shared/icon.model';
import { IconsRegistryService } from 'src/app/core/services/icons-registry.service';
import { ModalComponent } from 'src/app/core/components/modal/modal.component';
import { ModalContentComponent } from 'src/app/core/components/modal-content/modal-content.component';
import { PortalService } from 'src/app/core/components/portal/portal.service';
import { ShortcutCellComponent } from '../icon-types/shortcut-cell/shortcut-cell.component';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-icons-registry-settings-modal',
  imports: [ModalComponent, ModalContentComponent, ShortcutCellComponent, ButtonDirective],
  templateUrl: './icons-registry-settings-modal.component.html',
  styleUrl: './icons-registry-settings-modal.component.scss',
})
export class IconsRegistrySettingsModalComponent {
  private readonly iconsRegistryService = inject(IconsRegistryService);
  readonly portalService = inject(PortalService);
  readonly instance = inject<PortalInstance>(MODAL_INSTANCE);
  private readonly refresh$ = new BehaviorSubject<void>(undefined);

  readonly iconList = toSignal(
    this.refresh$.pipe(switchMap(() => this.iconsRegistryService.getAvailableIcons())),
  );

  readonly selectedIcon = signal<Icon | null>(null);

  select(icon: Icon): void {
    this.selectedIcon.set(icon);
  }

  confirmDelete(id: string): void {
    this.iconsRegistryService
      .deleteIcon(id)
      .pipe(
        tap(() => {
          this.selectedIcon.set(null);
          this.refresh$.next();
        }),
      )
      .subscribe();
  }
}
