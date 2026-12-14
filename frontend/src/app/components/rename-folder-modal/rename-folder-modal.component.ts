import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MODAL_CONTEXT,
  MODAL_INSTANCE,
  PortalInstance,
} from 'src/app/core/components/portal/portal-context.provider';

import { InputTextComponent } from 'src/app/core/components/controls/input-text/input-text.component';
import { ModalComponent } from 'src/app/core/components/modal/modal.component';
import { ModalContentComponent } from 'src/app/core/components/modal-content/modal-content.component';
import { RenameFolderModalContext } from './rename-folder-modal.types';

@Component({
  selector: 'app-rename-folder-modal',
  imports: [ModalComponent, ModalContentComponent, ReactiveFormsModule, InputTextComponent],
  templateUrl: './rename-folder-modal.component.html',
  styleUrl: './rename-folder-modal.component.scss',
})
export class RenameFolderModalComponent {
  private readonly fb = inject(FormBuilder);
  readonly instance = inject<PortalInstance>(MODAL_INSTANCE);
  readonly context = inject<RenameFolderModalContext>(MODAL_CONTEXT);

  readonly form = this.fb.group({
    name: [this.context.targetCell.content_data?.name, Validators.required],
  });

  confirm(): void {
    (this.context.targetCell.content_data as any).name = this.form.value.name;
    this.instance.resolve();
  }
}
