import { CustomActionType } from '@shared/custom-action.model';
import { FormControl } from '@angular/forms';
import { Icon } from '@shared/icon.model';

export interface CustomActionSettingsForm {
  type: CustomActionType | null;
  label: string;
  command: string;
  args: string;
  iconId: string;
}

export interface CustomActionSettingsFormControls {
  type: FormControl<CustomActionType | null>;
  label: FormControl<string | null>;
  command: FormControl<string | null>;
  args: FormControl<string | null>;
  icon: FormControl<Icon | null | undefined>;
}
