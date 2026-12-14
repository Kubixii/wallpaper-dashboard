import { Cell, DesktopConfiguration } from '@shared/desktop.model';
import { Component, DOCUMENT, ElementRef, Signal, effect, inject } from '@angular/core';

import { DesktopConfigService } from 'src/app/core/services/desktop-config.service';
import { DesktopZoneComponent } from '../desktop-zone/desktop-zone.component';
import { fromEvent } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

const possibleClickTarget = ['app-icon-wrapper', 'app-desktop-zone', 'app-desktop-wrapper'];

@Component({
  selector: 'app-desktop-wrapper',
  imports: [DesktopZoneComponent],
  templateUrl: './desktop-wrapper.component.html',
  styleUrl: './desktop-wrapper.component.scss',
  host: {
    '[class.edit-mode-active]': 'this.desktopConfigService.isEditMode()',
  },
})
export class DesktopWrapperComponent {
  private document = inject(DOCUMENT);
  readonly desktopConfigService = inject(DesktopConfigService);
  protected readonly elementRef = inject(ElementRef);

  readonly isEditMode = this.desktopConfigService.isEditMode;
  readonly clickSignal = toSignal(fromEvent(this.document, 'click'));

  readonly desktopConfig: Signal<DesktopConfiguration | null> =
    this.desktopConfigService.desktopConfig;

  constructor() {
    effect(() => {
      const click = this.clickSignal();
      if (
        click &&
        possibleClickTarget.indexOf((click.target as HTMLElement).nodeName.toLowerCase()) !== -1
      )
        this.desktopConfigService.documentClicked();
    });
  }
}
