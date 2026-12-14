import { Cell } from '@shared/desktop.model';
import { FormControl } from '@angular/forms';

export interface AddFolderModalContext {
  targetCell: Cell;
}

export interface AddFolderModalForm {
  name: string;
  maxColumns: string;
  maxRows: string;
  cellWidth: string;
  cellHeight: string;
  cellGap: string;
}

export interface AddFolderModalFormControls {
  name: FormControl<string | null>;
  maxColumns: FormControl<string | null>;
  maxRows: FormControl<string | null>;
  cellWidth: FormControl<string | null>;
  cellHeight: FormControl<string | null>;
  cellGap: FormControl<string | null>;
}
