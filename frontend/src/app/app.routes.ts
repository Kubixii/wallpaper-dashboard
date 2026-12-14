import { DesktopWrapperComponent } from './components/desktop-wrapper/desktop-wrapper.component';
import { NoDefinedLayoutComponent } from './components/no-defined-layout/no-defined-layout.component';
import { RouterPaths } from './core/constants/consts';
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: RouterPaths.NO_LAYOUT,
    component: NoDefinedLayoutComponent,
  },
  {
    path: RouterPaths.DESKTOP,
    component: DesktopWrapperComponent,
  },
];
