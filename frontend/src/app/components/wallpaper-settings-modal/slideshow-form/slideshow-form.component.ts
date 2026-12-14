import { Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { InputNumberComponent } from 'src/app/core/components/controls/input-number/input-number.component';
import { WallpaperConfigSlideshowConfigFormControls } from '../wallpaper-settings-modal.model';
import { WallpaperType } from '@shared/wallpaper.model';

@Component({
  selector: 'app-slideshow-form',
  imports: [ReactiveFormsModule, InputNumberComponent],
  templateUrl: './slideshow-form.component.html',
  styleUrl: './slideshow-form.component.scss',
})
export class SlideshowFormComponent {
  readonly form = input.required<FormGroup<WallpaperConfigSlideshowConfigFormControls>>();
  readonly controlName = WallpaperType.SLIDESHOW;
}
