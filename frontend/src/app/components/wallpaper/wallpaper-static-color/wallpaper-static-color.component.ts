import { Component, input } from '@angular/core';

@Component({
  selector: 'app-wallpaper-static-color',
  imports: [],
  template: '',
  styleUrl: './wallpaper-static-color.component.scss',
  host: {
    '[style.background-color]': 'config()',
  },
})
export class WallpaperStaticColorComponent {
  readonly config = input.required<string>();
}
