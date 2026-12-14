import { AbstractControl, FormGroup } from '@angular/forms';

export type RowControlsFactory = (currentSize?: number) => FormGroup;
