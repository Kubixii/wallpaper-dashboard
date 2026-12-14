import {
  ChangeDetectorRef,
  Component,
  OnInit,
  forwardRef,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import {
  ControlValueAccessor,
  FormControl,
  NG_VALUE_ACCESSOR,
  NgControl,
  Validators,
} from '@angular/forms';

import { HoldRepeatDirective } from 'src/app/core/directives/hold-repeat.directive';
import { numberValidator } from '../validators';

@Component({
  selector: 'app-input-number',
  imports: [HoldRepeatDirective],
  templateUrl: './input-number.component.html',
  styleUrl: './input-number.component.scss',
})
export class InputNumberComponent implements ControlValueAccessor, OnInit {
  readonly label = input.required<string>();
  readonly valueInput = input<number | null, unknown>(null, {
    alias: 'value',
    transform: (v) =>
      v !== null && v !== undefined && v !== '' && !isNaN(Number(v)) ? Number(v) : null,
  });
  readonly hasArrows = input<boolean>(false);
  readonly min = input<number>(0);
  readonly max = input<number>(100000000000);

  readonly valueChange = output<number | null>();
  readonly focus = output<Event | null>();

  private cdr = inject(ChangeDetectorRef);
  ngControl = inject(NgControl, { self: true, optional: true });

  value = linkedSignal(() => this.valueInput());
  disabled = false;

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  ngOnInit(): void {
    this.assignValidator();
  }

  private assignValidator(): void {
    if (this.ngControl?.control) {
      this.ngControl.control.addValidators(numberValidator());
      this.ngControl.control.updateValueAndValidity({ emitEvent: false });
    }
  }

  onChange = (value: number | null) => {};
  onTouched = () => {};

  writeValue(value: number): void {
    this.value.set(value !== undefined && value !== null ? value : 0);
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
    const rawValue = target.value;

    const parsed = rawValue !== '' ? parseInt(rawValue, 10) : null;
    const finalValue = parsed !== null && !isNaN(parsed) ? parsed : null;

    this.updateValue(finalValue);
  }

  onBlur(): void {
    this.onTouched();
  }

  setValue(delta = 0): void {
    const current = this.value() ?? 0;
    const newValue = Number(current) + delta;

    this.updateValue(newValue);
  }

  private updateValue(newValue: number | null): void {
    let value = newValue;
    if (value) {
      if (value < this.min()) value = this.min();
      if (value > this.max()) value = this.max();
    }

    this.value.set(value);
    this.onChange(value);
    this.valueChange.emit(value);
  }
}
