import { inject, Injectable } from '@angular/core';
import { PortalService } from '../components/portal/portal.service';
import { CustomActionsSettingsModalComponent } from 'src/app/components/custom-actions-settings-modal/custom-actions-settings-modal.component';

@Injectable({
  providedIn: 'root',
})
export class CustomActionsModalService {
  private portalService = inject(PortalService);

  openCustomActionsSettingsModal(): void {
    this.portalService.open({
      content: CustomActionsSettingsModalComponent,
    });
  }
}
