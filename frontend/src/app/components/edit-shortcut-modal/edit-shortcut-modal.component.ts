import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDropList,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import { Component, inject, signal } from '@angular/core';
import {
  EditShortcutForm,
  EditShortcutFormControls,
  EditShortcutModalContext,
} from './edit-shortcut-modal.types';
import {
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  ɵInternalFormsSharedModule,
} from '@angular/forms';
import {
  MODAL_CONTEXT,
  MODAL_INSTANCE,
  PortalInstance,
} from 'src/app/core/components/portal/portal-context.provider';
import { map, tap } from 'rxjs';

import { ButtonDirective } from 'src/app/core/directives/button/button.directive';
import { CustomAction } from '@shared/custom-action.model';
import { CustomActionsService } from 'src/app/core/services/custom-actions.service';
import { IMAGES } from 'src/app/core/constants/images';
import { IconsRegistryService } from 'src/app/core/services/icons-registry.service';
import { InputTextComponent } from 'src/app/core/components/controls/input-text/input-text.component';
import { ModalComponent } from 'src/app/core/components/modal/modal.component';
import { ModalContentComponent } from 'src/app/core/components/modal-content/modal-content.component';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-edit-shortcut-modal',
  imports: [
    ModalContentComponent,
    ModalComponent,
    ReactiveFormsModule,
    InputTextComponent,
    CdkDrag,
    CdkDropList,
    CdkDragHandle,
    ButtonDirective,
  ],
  templateUrl: './edit-shortcut-modal.component.html',
  styleUrl: './edit-shortcut-modal.component.scss',
})
export class EditShortcutModalComponent {
  private readonly iconsRegistryService = inject(IconsRegistryService);
  private readonly customActionsService = inject(CustomActionsService);
  private readonly fb = inject(FormBuilder);
  readonly instance = inject<PortalInstance>(MODAL_INSTANCE);
  readonly context = inject<EditShortcutModalContext>(MODAL_CONTEXT);

  readonly GRIP_VERTICAL = IMAGES.GRIP_VERTICAL;
  readonly PLUS_CIRCLE = IMAGES.PLUS_CIRCLE;
  readonly CLOSE_ICON = IMAGES.CLOSE_ICON;

  readonly isActionsAddOpened = signal<boolean>(false);
  readonly selectedAction = signal<CustomAction | null>(null);

  readonly iconData = toSignal(
    this.iconsRegistryService.getSingleIcon(this.context.iconId).pipe(
      tap((icon) => {
        this.form.patchValue({
          name: icon?.name,
          path: icon?.path,
          customActions: icon?.customActions,
        });
      }),
    ),
  );

  readonly customActions = toSignal(
    this.customActionsService
      .getCustomActions(this.context.iconId)
      .pipe(map((data) => data.actions)),
  );

  readonly form = this.fb.group<EditShortcutFormControls>({
    name: new FormControl<string>(''),
    path: new FormControl<string>(''),
    customActions: new FormControl<CustomAction[]>([]),
  });

  drop(event: CdkDragDrop<CustomAction[]>) {
    const currentArray = [...(this.form.controls.customActions.value ?? [])];
    moveItemInArray(currentArray, event.previousIndex, event.currentIndex);
    this.form.controls.customActions.setValue(currentArray);
  }

  openAddAction(): void {
    this.isActionsAddOpened.set(true);
  }

  closeAddAction(): void {
    this.isActionsAddOpened.set(false);
    this.selectedAction.set(null);
  }

  selectAction(action: CustomAction): void {
    this.selectedAction.set(action);
  }

  insertAction(): void {
    const action = this.selectedAction();
    if (!action) return;

    const currentArray = [...(this.form.controls.customActions.value ?? []), action];
    this.form.controls.customActions.setValue(currentArray);

    this.closeAddAction();
    this.selectedAction.set(null);
  }

  deleteAction(id: string): void {
    const filtered =
      this.form.controls.customActions.value?.filter((action) => action.id !== id) ?? [];
    this.form.controls.customActions.patchValue(filtered);
  }

  saveIcon(): void {
    this.iconsRegistryService
      .patchIcon(this.context.iconId, this.form.value as EditShortcutForm)
      .pipe(
        tap(() => {
          this.instance.resolve();
        }),
      )
      .subscribe();
  }
}
