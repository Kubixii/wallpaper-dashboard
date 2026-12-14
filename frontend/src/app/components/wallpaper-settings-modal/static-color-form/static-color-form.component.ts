import { Component, OnInit, input, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { InputColorPickerComponent } from 'src/app/core/components/controls/input-color-picker/input-color-picker.component';
import { WallpaperSettingsFormControls } from '../wallpaper-settings-modal.model';
import { WallpaperType } from '@shared/wallpaper.model';

@Component({
  selector: 'app-static-color-form',
  imports: [ReactiveFormsModule, InputColorPickerComponent],
  templateUrl: './static-color-form.component.html',
  styleUrl: './static-color-form.component.scss',
})
export class StaticColorFormComponent implements OnInit {
  readonly form = input.required<FormGroup<WallpaperSettingsFormControls>>();
  readonly controlName = WallpaperType.COLOR;

  readonly color = signal<string>('');

  ngOnInit(): void {
    this.color.set(this.form().value.colorConfig ?? '');
  }

  changeColor(color: string): void {
    this.color.set(color);

    this.form().patchValue({
      colorConfig: color,
    });
  }
}
