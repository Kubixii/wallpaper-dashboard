import { Component, OnDestroy, computed, inject, input, signal } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  WallpaperConfigGradientArrayFormControls,
  WallpaperConfigGradientConfigFormControls,
} from '../wallpaper-settings-modal.model';
import { startWith, switchMap } from 'rxjs';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';

import { ButtonDirective } from 'src/app/core/directives/button/button.directive';
import { HexFormatDirective } from 'src/app/core/directives/hex-format.directive';
import { IMAGES } from 'src/app/core/constants/images';
import { InputColorPickerComponent } from 'src/app/core/components/controls/input-color-picker/input-color-picker.component';
import { InputListComponent } from 'src/app/core/components/controls/input-list/input-list.component';
import { InputNumberComponent } from 'src/app/core/components/controls/input-number/input-number.component';
import { InputTextComponent } from 'src/app/core/components/controls/input-text/input-text.component';
import { ModalContentService } from 'src/app/core/components/modal-content/modal-content.service';
import { WallpaperType } from '@shared/wallpaper.model';
import { generateLinearGradient } from 'src/app/core/helpers/generate-linear-gradient';

@Component({
  selector: 'app-gradient-form',
  imports: [
    InputNumberComponent,
    ReactiveFormsModule,
    InputListComponent,
    InputTextComponent,
    InputColorPickerComponent,
    ButtonDirective,
    HexFormatDirective,
  ],
  templateUrl: './gradient-form.component.html',
  styleUrl: './gradient-form.component.scss',
})
export class GradientFormComponent implements OnDestroy {
  readonly form = input.required<FormGroup<WallpaperConfigGradientConfigFormControls>>();
  readonly controlName = WallpaperType.GRADIENT;
  readonly EYEDROPPER = IMAGES.EYEDROPPER;
  readonly fb = inject(FormBuilder);
  readonly modalContentService = inject(ModalContentService);

  readonly colorPickerOpened = signal<boolean>(false);
  readonly colorPickerParams = signal<FormGroup<WallpaperConfigGradientArrayFormControls> | null>(
    null,
  );

  readonly formValueSignal = toSignal(
    toObservable(this.form).pipe(
      switchMap((form) => form.valueChanges.pipe(startWith(form.value))),
    ),
  );

  readonly gradient = computed(() => {
    const value = this.formValueSignal();
    if (value?.gradient != null && value?.rotation != null)
      return generateLinearGradient(value.gradient, parseInt(value.rotation));
    return '';
  });

  readonly gradientItemFactory = () => {
    return this.fb.group<WallpaperConfigGradientArrayFormControls>({
      id: new FormControl<number | null>(Math.random() * 1000),
      color: new FormControl<string | null>(''),
      percent: new FormControl<number | null>(0, {
        validators: [Validators.min(0), Validators.max(100)],
      }),
    });
  };

  ngOnDestroy(): void {
    this.modalContentService.resetModalWidth();
  }

  setColorPickerParams(formGroup: FormGroup<WallpaperConfigGradientArrayFormControls>): void {
    this.colorPickerParams.set(formGroup ?? null);
  }

  openColorPicker(formGroup: FormGroup<WallpaperConfigGradientArrayFormControls>): void {
    this.colorPickerOpened.set(true);
    this.modalContentService.setModalWidth(1000);
    this.colorPickerParams.set(formGroup ?? null);
  }

  updateColor(color: string): void {
    this.colorPickerParams()?.controls.color.patchValue(color);
  }

  closeColorPicker(): void {
    this.colorPickerOpened.set(false);
    this.modalContentService.resetModalWidth();
  }
}
