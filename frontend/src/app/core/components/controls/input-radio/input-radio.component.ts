import { ChangeDetectorRef, Component, inject, input } from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';

import { InputRadioConfig } from './input-radio.model';

@Component({
  selector: 'app-input-radio',
  imports: [],
  templateUrl: './input-radio.component.html',
  styleUrl: './input-radio.component.scss',
})
export class InputRadioComponent implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly config = input.required<InputRadioConfig[]>();
  readonly isVertical = input<boolean>(false);

  private cdr = inject(ChangeDetectorRef);
  ngControl = inject(NgControl, { self: true, optional: true });

  value: string = '';
  disabled = false;

  onChange = (value: any) => {};
  onTouched = () => {};

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  writeValue(value: any): void {
    this.value = value !== undefined && value !== null ? value : '';
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value = target.value;

    this.onChange(this.value);
  }

  onBlur(): void {
    this.onTouched();
  }
}
