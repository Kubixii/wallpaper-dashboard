import { BehaviorSubject, map, switchMap, tap } from 'rxjs';
import { Component, Type, inject, signal } from '@angular/core';
import {
  CustomAction,
  CustomActionShortcut,
  CustomActionStandalone,
  CustomActionType,
} from '@shared/custom-action.model';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  MODAL_INSTANCE,
  PortalInstance,
} from '../../core/components/portal/portal-context.provider';

import { ButtonDirective } from 'src/app/core/directives/button/button.directive';
import { CdkDragPlaceholder } from '@angular/cdk/drag-drop';
import { CustomActionRegisterRequest } from '@shared/endpoints/custom-actions.model';
import { CustomActionSettingsFormControls } from './custom-actions-settings-modal.model';
import { CustomActionsService } from 'src/app/core/services/custom-actions.service';
import { IMAGES } from 'src/app/core/constants/images';
import { Icon } from '@shared/icon.model';
import { IconsRegistryService } from 'src/app/core/services/icons-registry.service';
import { InputDropdownComponent } from 'src/app/core/components/controls/input-dropdown/input-dropdown.component';
import { InputRadioComponent } from 'src/app/core/components/controls/input-radio/input-radio.component';
import { InputRadioConfig } from 'src/app/core/components/controls/input-radio/input-radio.model';
import { InputTextComponent } from 'src/app/core/components/controls/input-text/input-text.component';
import { ModalComponent } from 'src/app/core/components/modal/modal.component';
import { ModalContentComponent } from 'src/app/core/components/modal-content/modal-content.component';
import { ModalContentService } from '../../core/components/modal-content/modal-content.service';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-custom-actions-settings-modal',
  imports: [
    ModalComponent,
    ModalContentComponent,
    ReactiveFormsModule,
    InputTextComponent,
    ButtonDirective,
    InputRadioComponent,
    InputDropdownComponent,
  ],
  templateUrl: './custom-actions-settings-modal.component.html',
  styleUrl: './custom-actions-settings-modal.component.scss',
})
export class CustomActionsSettingsModalComponent {
  readonly PLUS_CIRCLE = IMAGES.PLUS_CIRCLE;

  private readonly customActionsService = inject(CustomActionsService);
  private readonly fb = inject(FormBuilder);
  private readonly modalContentService = inject(ModalContentService);
  private readonly iconsRegistryService = inject(IconsRegistryService);
  readonly instance = inject<PortalInstance>(MODAL_INSTANCE);

  readonly selectedAction = signal<CustomAction | { id: 'new' } | null>(null);
  readonly actionFormVisible = signal<boolean>(false);
  readonly isEdit = signal<boolean>(false);
  readonly radioConfig: InputRadioConfig[] = [
    {
      label: 'Standalone',
      value: CustomActionType.STANDALONE,
    },
    {
      label: 'Shortcut',
      value: CustomActionType.SHORTCUT,
    },
  ];
  readonly CustomActionType = CustomActionType;

  private readonly refresh$ = new BehaviorSubject<void>(undefined);

  readonly form = this.fb.group<CustomActionSettingsFormControls>({
    type: new FormControl<CustomActionType | null>(CustomActionType.STANDALONE),
    label: new FormControl<string | null>(''),
    command: new FormControl<string | null>(''),
    args: new FormControl<string | null>(''),
    icon: new FormControl<Icon | null | undefined>(null),
  });

  readonly actionsResponse = toSignal(
    this.refresh$.pipe(switchMap(() => this.customActionsService.getCustomActions())),
  );

  readonly availableIcons = toSignal(this.iconsRegistryService.getAvailableIcons());

  selectAction(action: CustomAction): void {
    this.selectedAction.set(action);
    this.actionFormVisible.set(true);
    this.isEdit.set(true);
    this.modalContentService.setModalWidth(800);

    const { type } = this.form.value;
    const act = action as any;

    const icons = this.availableIcons() ?? [];
    const iconObject = icons.find((icon: Icon) => icon.id === act.iconId) || null;

    this.form.patchValue({
      type: act.type,
      label: act.label,
      command: act.command,
      args: act.args,
      icon: iconObject,
    });
  }

  openAddForm(): void {
    this.actionFormVisible.set(true);
    this.selectedAction.set({ id: 'new' });
    this.isEdit.set(false);
    this.modalContentService.setModalWidth(800);
    this.resetForm();
  }

  closeForm(): void {
    this.actionFormVisible.set(false);
    this.selectedAction.set(null);
    this.isEdit.set(false);
    this.modalContentService.resetModalWidth();
    this.resetForm();
  }

  private resetForm(): void {
    this.form.patchValue({
      type: CustomActionType.STANDALONE,
      label: '',
      command: '',
      args: '',
      icon: null,
    });
  }

  saveAction(): void {
    const { type, label, command, args, icon } = this.form.getRawValue();
    const action = this.selectedAction();
    const iconId = icon?.id ?? null;
    const invalid = false;
    if (label && type) {
      this.customActionsService
        .saveAction(action?.id ?? '', { type, label, command, args, iconId, invalid })
        .pipe(
          tap(() => {
            this.closeForm();
            this.refresh$.next();
          }),
        )
        .subscribe();
    }
  }

  addAction(): void {
    const { type, label, command, args, icon } = this.form.getRawValue();
    const iconId = icon?.id ?? null;
    const invalid = false;
    if (label && type) {
      this.customActionsService
        .addAction({ type, label, command, args, iconId, invalid })
        .pipe(
          tap(() => {
            this.closeForm();
            this.refresh$.next();
          }),
        )
        .subscribe();
    }
  }

  deleteAction(): void {
    const id = this.selectedAction()?.id;
    if (id) {
      this.customActionsService
        .deleteAction(id)
        .pipe(
          tap(() => {
            this.closeForm();
            this.refresh$.next();
          }),
        )
        .subscribe();
    }
  }
}
