import { Component, OnDestroy, OnInit, inject, input } from '@angular/core';

import { BASE_PATH } from 'src/app/core/constants/ENDPOINTS';
import { FormGroup } from '@angular/forms';
import { ModalContentService } from 'src/app/core/components/modal-content/modal-content.service';
import { NgOptimizedImage } from '@angular/common';
import { StaticImageFormService } from './static-image-form.service';
import { WallpaperSettingsFormControls } from '../wallpaper-settings-modal.model';
import { WallpaperType } from '@shared/wallpaper.model';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-static-image-form',
  imports: [],
  templateUrl: './static-image-form.component.html',
  styleUrl: './static-image-form.component.scss',
})
export class StaticImageFormComponent implements OnInit, OnDestroy {
  readonly form = input.required<FormGroup<WallpaperSettingsFormControls>>();
  readonly controlName = WallpaperType.STATIC_IMAGE;
  readonly staticImageFormService = inject(StaticImageFormService);
  readonly modalContentService = inject(ModalContentService);

  readonly thumbnails = toSignal(
    this.staticImageFormService
      .getWallpaperTHumbnails()
      .pipe(
        map(({ data }) =>
          data?.map((item) => ({ ...item, thumbnailPath: `${BASE_PATH}${item.thumbnailPath}` })),
        ),
      ),
  );

  ngOnInit(): void {
    this.modalContentService.setModalWidth(900);
  }

  ngOnDestroy(): void {
    this.modalContentService.resetModalWidth();
  }

  select(wallpaper: string): void {
    this.form().controls.staticImageConfig.patchValue(wallpaper);
  }
}
