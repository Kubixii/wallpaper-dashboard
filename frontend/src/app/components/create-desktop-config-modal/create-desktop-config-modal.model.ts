import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';

export interface CreateDesktopConfigModalForm {
  availableWidth: FormControl<string | null>;
  availableHeight: FormControl<string | null>;
  zones: FormControl<ZoneConfigurationForm[] | null>;
}

export interface CreateDesktopConfigModalFormValue {
  availableWidth: string | null;
  availableHeight: string | null;
  zones: ZoneConfigurationForm[] | null;
}

export interface CreateDesktopConfigModalRequest {
  availableWidth: number;
  availableHeight: number;
  zones: ZoneConfigurationRequest[];
}

export interface ZoneConfigurationForm {
  zoneWidth: FormControl<string | null>;
  baseWidth: FormControl<string | null>;
  baseHeight: FormControl<string | null>;
  scale: FormControl<string | null>;
  gap: FormControl<string | null>;
}

export interface ZoneConfigurationFormValue {
  zoneWidth: string | null;
  baseWidth: string | null;
  baseHeight: string | null;
  scale: string | null;
  gap: string | null;
}

export interface ZoneConfigurationRequest {
  zoneWidth: number;
  baseWidth: number;
  baseHeight: number;
  scale: number;
  gap: number;
}

export const zoneTotalWidthValidator =
  (formControlName: string): ValidatorFn =>
  (control: AbstractControl): ValidationErrors | null => {
    const formGroup = control as FormGroup<CreateDesktopConfigModalForm>;

    const totalWidth = Number(formGroup.controls.availableWidth?.value ?? 0);

    const sumOfZonesWidth =
      formGroup.controls.zones.value?.reduce(
        (acc, zone) => acc + Number(zone?.zoneWidth ?? 0),
        0,
      ) ?? 0;

    formGroup.controls.zones.setErrors(
      sumOfZonesWidth > totalWidth
        ? {
            error: `Sum of zones width of ${sumOfZonesWidth}px exceeds the total ${totalWidth}px available width of desktop`,
            invalidControlName: formControlName,
          }
        : null,
    );

    return null;
  };
