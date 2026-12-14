import {
  ChangeDetectorRef,
  Component,
  forwardRef,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { ControlValueAccessor, FormControl, NG_VALUE_ACCESSOR, NgControl } from '@angular/forms';

@Component({
  selector: 'app-input-text',
  imports: [],
  templateUrl: './input-text.component.html',
  styleUrl: './input-text.component.scss',
})
export class InputTextComponent implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly valueInput = input<string | null>(null, { alias: 'value' });

  readonly valueChange = output<string | null>();
  readonly focus = output<Event | null>();

  private cdr = inject(ChangeDetectorRef);
  ngControl = inject(NgControl, { self: true, optional: true });

  value = linkedSignal(() => this.valueInput());
  disabled = false;

  onChange = (value: any) => {};
  onTouched = () => {};

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  writeValue(value: any): void {
    this.value.set(value !== undefined && value !== null ? value : '');
    this.cdr.markForCheck();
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
    this.value.set(target.value);

    this.onChange(this.value());

    this.valueChange.emit(this.value());
  }

  onBlur(): void {
    this.onTouched();
  }
}
