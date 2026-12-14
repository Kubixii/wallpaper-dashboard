import { CustomAction } from '@shared/custom-action.model';
import { FormControl } from '@angular/forms';

export interface EditShortcutModalContext {
  iconId: string;
}

export interface EditShortcutForm {
  name: string | null | undefined;
  path: string | null | undefined;
  customActions: CustomAction[] | null | undefined;
}

export interface EditShortcutFormControls {
  name: FormControl<string | null>;
  path: FormControl<string | null>;
  customActions: FormControl<CustomAction[] | null>;
}
