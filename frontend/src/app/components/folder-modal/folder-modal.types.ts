import { Signal } from '@angular/core';
import { ZoneConfiguration } from '@shared/desktop.model';

export interface FolderModalContext {
  x: number;
  y: number;
  width: number;
  height: number;
  zone: Signal<ZoneConfiguration>;
}
