import { Directive, HostListener, inject, output, signal } from '@angular/core';

import { LongPressHelperService } from '../services/long-press-helper.service';

@Directive({
  selector: '[appCtrlClick]',
})
export class CtrlClickDirective {
  // Zmieniono na obsługę Ctrl + LPM
  private readonly longPressHelperService = inject(LongPressHelperService);

  // Callback wywoływany przy Ctrl + LPM
  onCtrlClick?: (mouseEvent: MouseEvent) => void;

  readonly disableForContainerSelectors: string[] = [];

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    // Sprawdzenie, czy element docelowy nie jest zablokowany
    const targetNodeName = (event.target as HTMLElement).nodeName.toLowerCase();
    if (this.disableForContainerSelectors.includes(targetNodeName)) {
      return;
    }

    // Sprawdzenie warunków: czy wciśnięto Ctrl, czy to LPM (button === 0) oraz czy serwis pozwala na akcję
    if (event.ctrlKey && event.button === 0 && this.longPressHelperService.canLongPress()) {
      event.stopPropagation();
      event.preventDefault(); // Opcjonalnie: zapobiega domyślnemu zachowaniu przeglądarki dla Ctrl+klik

      if (this.onCtrlClick) {
        this.onCtrlClick(event);
      }
    }
  }
}
