import { AddFolderModalContext, AddFolderModalFormControls } from './add-folder-modal.types';
import { CellContentType, Folder } from '@shared/desktop.model';
import { Component, OnInit, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MODAL_CONTEXT,
  MODAL_INSTANCE,
  PortalInstance,
} from 'src/app/core/components/portal/portal-context.provider';

import { InputTextComponent } from 'src/app/core/components/controls/input-text/input-text.component';
import { ModalComponent } from 'src/app/core/components/modal/modal.component';
import { ModalContentComponent } from 'src/app/core/components/modal-content/modal-content.component';

@Component({
  selector: 'app-add-folder-modal',
  imports: [ModalComponent, ModalContentComponent, InputTextComponent, ReactiveFormsModule],
  templateUrl: './add-folder-modal.component.html',
  styleUrl: './add-folder-modal.component.scss',
})
export class AddFolderModalComponent implements OnInit {
  readonly instance = inject<PortalInstance>(MODAL_INSTANCE);
  readonly context = inject<AddFolderModalContext>(MODAL_CONTEXT);

  private readonly fb = inject(NonNullableFormBuilder);

  form!: FormGroup<AddFolderModalFormControls>;

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.form = this.fb.group<AddFolderModalFormControls>({
      name: new FormControl<string | null>(''),
      maxColumns: new FormControl<string | null>('8'),
      maxRows: new FormControl<string | null>('8'),
      cellWidth: new FormControl<string | null>('110'),
      cellHeight: new FormControl<string | null>('50'),
      cellGap: new FormControl<string | null>('16'),
    });
  }

  confirm(): void {
    this.context.targetCell.content_type = CellContentType.FOLDER;
    this.context.targetCell.content_data = this.createFolderConfig();
    this.instance.resolve();
  }

  private createFolderConfig(): Folder {
    const { name, maxColumns, maxRows, cellWidth, cellHeight, cellGap } = this.form.value;
    return {
      zone_id: `${(name ?? '') + Math.random()}`,
      x: 0,
      y: 0,
      zoneWidth: 0,
      name: name ?? '',
      zoneHeight: 0,
      cellWidth: parseInt(cellWidth ?? '110'),
      cellHeight: parseInt(cellHeight ?? '50'),
      cellsCount: 0,
      cellGap: parseInt(cellGap ?? '16'),
      maxColumns: parseInt(maxColumns ?? '8'),
      maxRows: parseInt(maxRows ?? '8'),
      cells: [],
    };
  }
}
