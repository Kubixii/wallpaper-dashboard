import { Cell, CellContent, CellContentType, DesktopConfiguration } from '@shared/desktop.model';
import { Component, HostBinding, HostListener, OnInit, computed, inject } from '@angular/core';
import {
  ContextMenuDialogContext,
  ContextMenuDialogItem,
} from './core/components/context-menu-dialog/context-menu-dialog.types';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ɵInternalFormsSharedModule,
} from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router, RouterOutlet } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';

import { ButtonDirective } from './core/directives/button/button.directive';
import { CellDragBehaviorDirective } from './core/directives/cell-drag-behavior.directive';
import { ComponentRegistryService } from './core/services/component-registry.service';
import { ContextMenuDialogComponent } from './core/components/context-menu-dialog/context-menu-dialog.component';
import { ContextMenuItemsResolverService } from './core/services/context-menu-items-resolver.service';
import { CtrlClickDirective } from './core/directives/ctrl-click.directive';
import { DesktopConfigService } from './core/services/desktop-config.service';
import { DesktopZoneComponent } from './components/desktop-zone/desktop-zone.component';
import { Icon } from '@shared/icon.model';
import { InputDropdownComponent } from './core/components/controls/input-dropdown/input-dropdown.component';
import { InputListComponent } from './core/components/controls/input-list/input-list.component';
import { InputNumberComponent } from './core/components/controls/input-number/input-number.component';
import { InputRadioConfig } from './core/components/controls/input-radio/input-radio.model';
import { InputTextComponent } from './core/components/controls/input-text/input-text.component';
import { JsonPipe } from '@angular/common';
import { PortalComponent } from './core/components/portal/portal.component';
import { PortalService } from './core/components/portal/portal.service';
import { PossibleValue } from './core/components/controls/input-dropdown/input-dropdown.types';
import { RegisterDesktopConfigResponse } from '@shared/endpoints/desktop-config.model';
import { ResolutionStreamDirective } from './core/directives/resolution-stream.directive';
import { RouterPaths } from './core/constants/consts';
import { RowControlsFactory } from './core/components/controls/input-list/input-list.types';
import { WallpaperWrapperComponent } from './components/wallpaper/wallpaper-wrapper.component';

@Component({
  selector: 'app-root',
  imports: [PortalComponent, RouterOutlet, WallpaperWrapperComponent, ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  hostDirectives: [ResolutionStreamDirective, CtrlClickDirective],
})
export class App implements OnInit {
  private readonly resizeObserver = inject(ResolutionStreamDirective);
  private readonly desktopConfigService = inject(DesktopConfigService);
  private readonly router = inject(Router);
  private readonly portalService = inject(PortalService);
  private readonly ctrlClickDirective = inject(CtrlClickDirective);
  private readonly contextMenuItemsResolverService = inject(ContextMenuItemsResolverService);

  readonly onCtrlClick = (event: MouseEvent) => {
    const config = this.desktopConfigService.desktopConfig();
    if (config) {
      const menuItems = this.contextMenuItemsResolverService.resolveContextMenuItems(event);
      if (menuItems.length)
        this.portalService.open<ContextMenuDialogContext>({
          content: ContextMenuDialogComponent,
          context: {
            x: event.clientX,
            y: event.clientY,
            menuItems: this.contextMenuItemsResolverService.resolveContextMenuItems(event),
          },
        });
    }
  };

  ngOnInit(): void {
    this.getConfig();
    this.ctrlClickDirective.disableForContainerSelectors.push('div');
    this.ctrlClickDirective.onCtrlClick = this.onCtrlClick;
  }

  private getConfig(): void {
    this.resizeObserver.screenSize$
      .pipe(
        switchMap((dimensions) =>
          this.desktopConfigService.getDesktopLayoutConfig(dimensions).pipe(
            tap(({ msg, data }: RegisterDesktopConfigResponse) => {
              if (data) {
                this.desktopConfigService.setDesktopConfig(data as DesktopConfiguration);
                setTimeout(() => {
                  this.router.navigate([RouterPaths.DESKTOP]);
                }, 100);
              }
            }),
            catchError((error: HttpErrorResponse) => {
              if (error.status === 404) {
                this.router.navigate([RouterPaths.NO_LAYOUT]);
              }
              return of(null);
            }),
          ),
        ),
      )
      .subscribe();
  }
}
