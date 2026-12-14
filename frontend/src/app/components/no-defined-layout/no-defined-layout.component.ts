import { Component, computed, inject } from '@angular/core';

import { ButtonDirective } from '../../core/directives/button/button.directive';
import { CreateDesktopConfigModalComponent } from '../create-desktop-config-modal/create-desktop-config-modal.component';
import { PortalService } from '../../core/components/portal/portal.service';
import { ResolutionStreamDirective } from '../../core/directives/resolution-stream.directive';
import { Router } from '@angular/router';
import { RouterPaths } from 'src/app/core/constants/consts';
import { WindowSize } from 'src/app/core/types';

@Component({
  selector: 'app-no-defined-layout',
  imports: [ButtonDirective],
  templateUrl: './no-defined-layout.component.html',
  styleUrl: './no-defined-layout.component.scss',
})
export class NoDefinedLayoutComponent {
  private readonly resolutionStreamDirective = inject(ResolutionStreamDirective);
  private readonly portalService = inject(PortalService);
  private readonly router = inject(Router);

  readonly message = computed(() => {
    const { width, height } = this.resolutionStreamDirective.screenSize();
    return `Desktop config for resolution ${width}x${height} does not exist`;
  });

  openCreateModal(): void {
    this.portalService
      .open<WindowSize>({
        content: CreateDesktopConfigModalComponent,
        context: this.resolutionStreamDirective.screenSize(),
      })
      .then(() => {
        this.router.navigate([RouterPaths.DESKTOP]);
      });
  }
}
