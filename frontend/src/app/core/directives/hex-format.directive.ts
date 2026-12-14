import { Directive, HostListener, inject, output } from '@angular/core';

import { NgControl } from '@angular/forms';
import { ensureHexPrefix } from '../helpers/ensure-hex-prefix';

@Directive({
  selector: '[appHexFormat]',
  standalone: true,
})
export class HexFormatDirective {
  readonly formatHex = output<string>();
  private ngControl = inject(NgControl, { optional: true });

  @HostListener('keyup')
  onBlur(): void {
    const currentValue = this.ngControl?.value;
    if (currentValue) {
      const formattedValue = ensureHexPrefix(currentValue);

      if (formattedValue !== currentValue) {
        this.ngControl?.control?.setValue(formattedValue, { emitEvent: true });
        this.formatHex.emit(formattedValue);
      }
    }
  }
}
