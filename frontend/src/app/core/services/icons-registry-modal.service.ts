import { Injectable, inject } from '@angular/core';

import { EditShortcutModalComponent } from '../../components/edit-shortcut-modal/edit-shortcut-modal.component';
import { IconsRegistrySettingsModalComponent } from '../../components/icons-registry-settings-modal/icons-registry-settings-modal.component';
import { PortalService } from '../components/portal/portal.service';

@Injectable({
  providedIn: 'root',
})
export class IconsRegistryModalService {
  private portalService = inject(PortalService);

  openIconsRegistrySettingsModal(): void {
    this.portalService.open({
      content: IconsRegistrySettingsModalComponent,
    });
  }
  openEditIconModal(iconId: string): void {
    this.portalService.open({
      content: EditShortcutModalComponent,
      context: { iconId },
    });
  }
}
