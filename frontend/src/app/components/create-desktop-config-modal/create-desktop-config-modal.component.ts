import { Component, OnInit, inject } from '@angular/core';
import {
  CreateDesktopConfigModalForm,
  ZoneConfigurationForm,
  zoneTotalWidthValidator,
} from './create-desktop-config-modal.model';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MODAL_INSTANCE,
  PortalDestroy,
  PortalInstance,
} from 'src/app/core/components/portal/portal-context.provider';
import { Observable, of, switchMap } from 'rxjs';

import { CreateDesktopConfigModalService } from './create-desktop-config-modal.service';
import { IMAGES } from 'src/app/core/constants/images';
import { InputListComponent } from 'src/app/core/components/controls/input-list/input-list.component';
import { InputNumberComponent } from 'src/app/core/components/controls/input-number/input-number.component';
import { MODAL_CONTEXT } from '../../core/components/portal/portal-context.provider';
import { ModalComponent } from 'src/app/core/components/modal/modal.component';
import { ModalContentComponent } from 'src/app/core/components/modal-content/modal-content.component';
import { NgOptimizedImage } from '@angular/common';
import { WindowSize } from 'src/app/core/types';

@Component({
  selector: 'app-create-desktop-config-modal',
  imports: [
    ModalComponent,
    ModalContentComponent,
    InputNumberComponent,
    ReactiveFormsModule,
    InputListComponent,
    NgOptimizedImage,
  ],
  templateUrl: './create-desktop-config-modal.component.html',
  styleUrl: './create-desktop-config-modal.component.scss',
})
export class CreateDesktopConfigModalComponent implements OnInit {
  readonly CLOSE_ICON = IMAGES.CLOSE_ICON;

  readonly instance = inject<PortalInstance>(MODAL_INSTANCE);
  readonly context = inject<WindowSize>(MODAL_CONTEXT);
  readonly fb = inject(FormBuilder);
  readonly createDesktopConfigModalService = inject(CreateDesktopConfigModalService);

  protected formGroup!: FormGroup<CreateDesktopConfigModalForm>;

  protected zoneConfigFactory = () => {
    return this.fb.group<ZoneConfigurationForm>({
      zoneWidth: new FormControl<string | null>(''),
      scale: new FormControl<string | null>('1'),
      baseWidth: new FormControl<string | null>('110'),
      baseHeight: new FormControl<string | null>('50'),
      gap: new FormControl<string | null>('16'),
    });
  };

  ngOnInit(): void {
    this.createFormGroup();

    this.instance.onDestroy({
      type: 'observable',
      callback: () => this.generateConfig(),
    });
  }

  private createFormGroup(): void {
    if (this.context) {
      this.formGroup = this.fb.group(
        {
          availableWidth: [
            `${this.context.width}`,
            [Validators.required, Validators.min(0), Validators.max(this.context.width)],
          ],
          availableHeight: [
            `${this.context.height}`,
            [Validators.required, Validators.min(0), Validators.max(this.context.height)],
          ],
          zones: [[] as ZoneConfigurationForm[]],
        },
        { validators: [zoneTotalWidthValidator('zoneWidth')] },
      );
    }
  }

  generateConfig(): Observable<any> {
    return this.instance
      .destroyType()
      .pipe(
        switchMap((destroyType) =>
          destroyType === PortalDestroy.RESOLVE
            ? this.createDesktopConfigModalService.generateGridConfig(this.formGroup.value)
            : of(null),
        ),
      );
  }
}
