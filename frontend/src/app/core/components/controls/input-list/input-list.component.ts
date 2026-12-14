import {
  AbstractControl,
  ControlValueAccessor,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  NG_VALUE_ACCESSOR,
  NgControl,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  Component,
  DestroyRef,
  OnDestroy,
  OnInit,
  Signal,
  TemplateRef,
  contentChild,
  forwardRef,
  inject,
  input,
} from '@angular/core';
import { JsonPipe, NgOptimizedImage, NgTemplateOutlet } from '@angular/common';

import { ButtonDirective } from '../../../directives/button/button.directive';
import { IMAGES } from 'src/app/core/constants/images';
import { RowControlsFactory } from './input-list.types';
import { takeUntil } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-input-list',
  imports: [ButtonDirective, NgTemplateOutlet, NgOptimizedImage, ReactiveFormsModule],
  templateUrl: './input-list.component.html',
  styleUrl: './input-list.component.scss',
})
export class InputListComponent implements ControlValueAccessor, OnInit {
  readonly label = input.required<string>();
  readonly rowControlsFactory = input.required<RowControlsFactory>();

  readonly CLOSE_ICON = IMAGES.CLOSE_ICON;

  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  ngControl = inject(NgControl, { self: true, optional: true });

  array = this.fb.array<FormGroup>([]);

  templateRef = contentChild(TemplateRef);

  value: FormArray<AbstractControl<any, any, any>> = new FormArray<any>([]);
  disabled = false;

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  ngOnInit(): void {
    this.array.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((val) => {
      this.onChange(val);
      this.checkForErrors();
    });
  }

  onChange = (value: any) => {};
  onTouched = () => {};

  writeValue(value: any): void {
    this.array.clear();
    if (Array.isArray(value)) {
      value.forEach((item) => {
        const rowGroup = this.rowControlsFactory()(this.array.length);
        rowGroup.patchValue(item, { emitEvent: false });
        this.array.push(rowGroup);
      });
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    isDisabled ? this.array.disable() : this.array.enable();
  }

  checkForErrors(): void {
    if (this.ngControl?.control?.errors) {
      const controlName = this.ngControl?.control?.errors?.['invalidControlName'];
      this.array.controls.map((group) => {
        group.controls[controlName].setErrors({});
      });
    }
  }

  addRow() {
    this.array.push(this.rowControlsFactory()(this.array.length));
  }

  removeRow(index: number) {
    this.array.removeAt(index);
  }
}
