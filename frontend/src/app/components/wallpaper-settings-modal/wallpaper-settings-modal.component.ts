import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  ɵInternalFormsSharedModule,
} from '@angular/forms';
import {
  MODAL_CONTEXT,
  MODAL_INSTANCE,
  PortalDestroy,
  PortalInstance,
} from 'src/app/core/components/portal/portal-context.provider';
import { Subject, map, of, switchMap, takeUntil, tap } from 'rxjs';
import { WallpaperConfig, WallpaperType } from '@shared/wallpaper.model';
import {
  WallpaperConfigGradientArrayForm,
  WallpaperSettingsForm,
  WallpaperSettingsFormControls,
} from './wallpaper-settings-modal.model';

import { GradientFormComponent } from './gradient-form/gradient-form.component';
import { InputRadioComponent } from 'src/app/core/components/controls/input-radio/input-radio.component';
import { InputRadioConfig } from 'src/app/core/components/controls/input-radio/input-radio.model';
import { ModalComponent } from 'src/app/core/components/modal/modal.component';
import { ModalContentComponent } from 'src/app/core/components/modal-content/modal-content.component';
import { SlideshowFormComponent } from './slideshow-form/slideshow-form.component';
import { StaticColorFormComponent } from './static-color-form/static-color-form.component';
import { StaticImageFormComponent } from './static-image-form/static-image-form.component';
import { WallpaperConfigService } from '../../core/services/wallpaper-config.service';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-wallpaper-settings-modal',
  imports: [
    ModalComponent,
    ModalContentComponent,
    ɵInternalFormsSharedModule,
    ReactiveFormsModule,
    InputRadioComponent,
    StaticColorFormComponent,
    SlideshowFormComponent,
    StaticImageFormComponent,
    GradientFormComponent,
  ],
  templateUrl: './wallpaper-settings-modal.component.html',
  styleUrl: './wallpaper-settings-modal.component.scss',
})
export class WallpaperSettingsModalComponent implements OnInit {
  private readonly wallpaperConfigService = inject(WallpaperConfigService);
  readonly instance = inject<PortalInstance>(MODAL_INSTANCE);
  readonly context = inject<WallpaperSettingsForm>(MODAL_CONTEXT);
  private readonly destroy = new Subject<void>();

  readonly wallpaperType = WallpaperType;

  readonly radioConfig: InputRadioConfig<WallpaperType>[] = [
    {
      label: 'Static color',
      value: WallpaperType.COLOR,
    },
    {
      label: 'Gradient',
      value: WallpaperType.GRADIENT,
    },
    {
      label: 'Static image',
      value: WallpaperType.STATIC_IMAGE,
    },
    {
      label: 'Slideshow',
      value: WallpaperType.SLIDESHOW,
    },
  ];

  private readonly fb = inject(FormBuilder);

  form!: FormGroup<WallpaperSettingsFormControls>;

  ngOnInit(): void {
    this.initForm();
    this.instance.onDestroy({
      type: 'observable',
      callback: () =>
        this.instance
          .destroyType()
          .pipe(
            switchMap((destroyType) =>
              destroyType === PortalDestroy.RESOLVE
                ? this.wallpaperConfigService.saveWallpaperConfig(this.preparePayload())
                : of(null),
            ),
          ),
    });
  }

  private preparePayload(): WallpaperConfig {
    const value = this.form.getRawValue();
    return {
      currentWallpaperConfig: value.currentWallpaperConfig ?? WallpaperType.COLOR,
      colorConfig: value.colorConfig ?? 'white',
      gradientConfig: {
        rotation: parseInt(value.gradientConfig.rotation ?? '0'),
        gradient: (value.gradientConfig.gradient ?? []).map((gradient) => ({
          ...gradient,
          percent: gradient.percent,
        })),
      },
      staticImageConfig: value.staticImageConfig ?? '',
      slideshowConfig: {
        swapAnimationDuration: parseInt(value.slideshowConfig.swapAnimationDuration ?? '2000'),
        swapInterval: parseInt(value.slideshowConfig.swapInterval ?? '20000'),
      },
    };
  }

  initForm(): void {
    this.form = this.fb.group({
      currentWallpaperConfig: new FormControl<WallpaperType | null>(
        this.context.currentWallpaperConfig ?? WallpaperType.COLOR,
      ),
      [WallpaperType.COLOR]: new FormControl<string | null>(
        this.context[WallpaperType.COLOR] ?? '',
      ),
      [WallpaperType.GRADIENT]: this.fb.group({
        rotation: new FormControl<string | null>(
          `${this.context[WallpaperType.GRADIENT].rotation ?? '0'}`,
          { validators: [Validators.min(0), Validators.max(360)] },
        ),
        gradient: new FormControl<WallpaperConfigGradientArrayForm[] | null>(
          (this.context[WallpaperType.GRADIENT].gradient ?? []).map((gradient) => ({
            ...gradient,
            id: Math.random() * 1000,
            percent: gradient.percent,
          })),
        ),
      }),
      [WallpaperType.STATIC_IMAGE]: new FormControl<string | null>(
        this.context[WallpaperType.STATIC_IMAGE] ?? '',
      ),
      [WallpaperType.SLIDESHOW]: this.fb.group({
        swapAnimationDuration: new FormControl<string | null>(
          `${this.context[WallpaperType.SLIDESHOW].swapAnimationDuration}`,
        ),
        swapInterval: new FormControl<string | null>(
          `${this.context[WallpaperType.SLIDESHOW].swapInterval}`,
        ),
      }),
    });
  }

  confirm(): void {
    this.instance.resolve();
  }
}
