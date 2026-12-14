import { Component, computed, input } from '@angular/core';

import { WallpaperConfigGradientConfig } from '@shared/wallpaper.model';
import { generateLinearGradient } from 'src/app/core/helpers/generate-linear-gradient';

@Component({
  selector: 'app-wallpaper-gradient',
  imports: [],
  template: '',
  styleUrl: './wallpaper-gradient.component.scss',
  host: {
    '[style.background]': 'gradient()',
  },
})
export class WallpaperGradientComponent {
  readonly config = input.required<WallpaperConfigGradientConfig>();

  readonly gradient = computed(() => {
    const value = this.config();
    if (value?.gradient != null && value?.rotation != null)
      return generateLinearGradient(value.gradient, value.rotation);
    return '';
  });
}
