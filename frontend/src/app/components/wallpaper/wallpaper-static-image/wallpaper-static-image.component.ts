import { Component, computed, input } from '@angular/core';

import { BASE_PATH } from 'src/app/core/constants/ENDPOINTS';

@Component({
  selector: 'app-wallpaper-static-image',
  imports: [],
  template: '',
  styleUrl: './wallpaper-static-image.component.scss',
  host: {
    '[style.background-image]': 'image()',
  },
})
export class WallpaperStaticImageComponent {
  readonly config = input.required<string>();

  readonly image = computed(() => `url(${BASE_PATH}${this.config()})`);
}
