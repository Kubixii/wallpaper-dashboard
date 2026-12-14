import { Cell, DesktopConfiguration, ZoneConfiguration } from '@shared/desktop.model';
import {
  DesktopConfigResponse,
  RegisterDesktopConfigResponse,
} from '@shared/endpoints/desktop-config.model';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, Subject, debounceTime, tap } from 'rxjs';
import { OpenedFolderData, WindowSize } from '../types';

import { AddFolderModalComponent } from 'src/app/components/add-folder-modal/add-folder-modal.component';
import { AddFolderModalContext } from 'src/app/components/add-folder-modal/add-folder-modal.types';
import { AddIconModalComponent } from 'src/app/components/add-icon-modal/add-icon-modal.component';
import { AddIconModalContext } from 'src/app/components/add-icon-modal/add-icon-modal.types';
import { ENDPOINTS } from '../constants/ENDPOINTS';
import { HttpClient } from '@angular/common/http';
import { PortalService } from '../components/portal/portal.service';
import { RenameFolderModalComponent } from 'src/app/components/rename-folder-modal/rename-folder-modal.component';
import { RenameFolderModalContext } from 'src/app/components/rename-folder-modal/rename-folder-modal.types';
import { findTargetCellHelper } from '../helpers/find-target-cell';

export interface Point {
  x: number;
  y: number;
}

@Injectable({
  providedIn: 'root',
})
export class DesktopConfigService {
  private readonly http = inject(HttpClient);
  private readonly portalService = inject(PortalService);

  private readonly _desktopConfig = signal<DesktopConfiguration | null>(null);
  readonly desktopConfig = this._desktopConfig.asReadonly();

  private readonly _isEditMode = signal<boolean>(false);
  readonly isEditMode = this._isEditMode.asReadonly();

  private readonly _openedFolderZone = signal<OpenedFolderData>(null);
  readonly openedFolderZone = this._openedFolderZone.asReadonly();

  private readonly documentClick = new Subject<void>();
  readonly documentClick$ = this.documentClick.asObservable();

  private readonly _isCellMoving = signal<boolean>(false);
  readonly isCellMoving = this._isCellMoving.asReadonly();

  documentClicked(): void {
    this.documentClick.next();
  }

  setDesktopConfig(config: DesktopConfiguration): void {
    this._desktopConfig.set(config);
  }

  setEditMode(value: boolean): void {
    this._isEditMode.set(value);
  }

  setCellMoving(value: boolean): void {
    this._isCellMoving.set(value);
  }

  setOpenedFolder(value: OpenedFolderData): void {
    this._openedFolderZone.set(value);
  }

  findTargetCell(dropPoint: Point): Cell | null {
    const folderData = this.openedFolderZone();

    const zones: ZoneConfiguration[] =
      folderData && this.isDropInsideFolder(dropPoint.x, dropPoint.y, folderData)
        ? [folderData.zone]
        : (this.desktopConfig()?.zones ?? []);

    return findTargetCellHelper(dropPoint, zones);
  }

  private isDropInsideFolder(
    dropX: number,
    dropY: number,
    folderData: NonNullable<OpenedFolderData>,
  ): boolean {
    const { rect } = folderData;

    const actualXStart = rect.x_start();
    const actualXEnd = rect.x_end();

    const actualYStart = rect.y_start();
    const actualYEnd = rect.y_end();

    return (
      dropX >= actualXStart && dropX <= actualXEnd && dropY >= actualYStart && dropY <= actualYEnd
    );
  }

  getDesktopLayoutConfig(dimensions: WindowSize): Observable<RegisterDesktopConfigResponse> {
    const { width, height } = {
      width: dimensions.width ?? -1,
      height: dimensions.height ?? -1,
    };

    return this.http
      .get<RegisterDesktopConfigResponse>(
        ENDPOINTS.GET['/desktop-configs/:desktopId'](`${width}x${height}`),
      )
      .pipe(debounceTime(100));
  }

  saveLayoutConfig(): Observable<DesktopConfigResponse> {
    const config = this.desktopConfig();

    if (!config) {
      throw new Error('Brak konfiguracji pulpitu do zapisu.');
    }

    const { width, height } = {
      width: config.totalWidth ?? -1,
      height: config.actualHeight ?? -1,
    };

    return this.http.put<DesktopConfigResponse>(
      ENDPOINTS.PUT['/desktop-configs/:desktopId'](`${width}x${height}`),
      config,
    );
  }

  discardLayoutConfigChanges(): Observable<DesktopConfigResponse> {
    const config = this.desktopConfig();

    if (!config) {
      throw new Error('Brak konfiguracji pulpitu do pobrania.');
    }

    const { width, height } = {
      width: config.totalWidth ?? -1,
      height: config.actualHeight ?? -1,
    };

    return this.http
      .get<DesktopConfigResponse>(
        ENDPOINTS.GET['/desktop-configs/:desktopId'](`${width}x${height}`),
      )
      .pipe(
        tap(({ data }) => {
          this._desktopConfig.set(data);
        }),
      );
  }

  addIcon(targetCell: Cell): void {
    this.portalService.open<AddIconModalContext>({
      content: AddIconModalComponent,
      context: { targetCell },
    });
  }

  addFolder(targetCell: Cell): void {
    this.portalService.open<AddFolderModalContext>({
      content: AddFolderModalComponent,
      context: { targetCell },
    });
  }

  renameFolder(targetCell: Cell): void {
    this.portalService.open<RenameFolderModalContext>({
      content: RenameFolderModalComponent,
      context: { targetCell },
    });
  }
}
