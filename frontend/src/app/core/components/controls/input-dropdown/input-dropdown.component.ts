import {
  ChangeDetectorRef,
  Component,
  TemplateRef,
  computed,
  contentChild,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';

import { IMAGES } from 'src/app/core/constants/images';
import { NgTemplateOutlet } from '@angular/common';
import { OverlayModule } from '@angular/cdk/overlay';
import { PossibleValue } from './input-dropdown.types';

@Component({
  selector: 'app-input-dropdown',
  imports: [NgTemplateOutlet, OverlayModule],
  templateUrl: './input-dropdown.component.html',
  styleUrl: './input-dropdown.component.scss',
})
export class InputDropdownComponent<
  T extends PossibleValue = PossibleValue,
> implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly possibleValues = input.required<T[]>();
  readonly valueInput = input<T | null>(null, { alias: 'value' });

  readonly valueChange = output<T | null>();
  readonly focus = output<Event | null>();

  private cdr = inject(ChangeDetectorRef);
  readonly ngControl = inject(NgControl, { self: true, optional: true });

  readonly CARET_DOWN = IMAGES.CARET_DOWN;
  readonly CARET_UP = IMAGES.CARET_UP;
  readonly CLOSE_ICON = IMAGES.CLOSE_ICON;

  readonly value = linkedSignal(() => this.valueInput());
  disabled = false;

  readonly hasValue = computed(() => {
    const value = this.value();

    return !!value;
  });

  readonly isOpened = signal<boolean>(false);

  templateRef = contentChild(TemplateRef);

  readonly hasContent = computed(() => !!this.templateRef());

  onChange = (value: any) => {};
  onTouched = () => {};

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  toggleDropdown(): void {
    this.isOpened.update((val) => !val);
  }

  openDropdown(event?: Event): void {
    event?.stopPropagation();
    this.isOpened.set(true);
  }

  closeDropdown(event: Event): void {
    event.stopPropagation();
    this.isOpened.set(false);
  }

  clearSelected(event: Event): void {
    event.stopPropagation();
    this.onInput(null);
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

  onInput(value: T | null): void {
    this.isOpened.set(false);
    this.value.set(value);
    this.onChange(this.value());
    this.valueChange.emit(this.value());
  }

  onBlur(): void {
    this.onTouched();
  }
}
