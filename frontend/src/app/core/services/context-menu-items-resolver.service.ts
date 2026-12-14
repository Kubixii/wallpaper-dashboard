import { CellContentType, DesktopConfiguration, ZoneConfiguration } from '@shared/desktop.model';
import { Injectable, inject } from '@angular/core';

import { ContextMenuDialogItem } from '../components/context-menu-dialog/context-menu-dialog.types';
import { CustomActionsModalService } from './custom-actions-modal.service';
import { CustomActionsService } from './custom-actions.service';
import { DesktopConfigService } from './desktop-config.service';
import { IMAGES } from '../constants/images';
import { IconsRegistryModalService } from './icons-registry-modal.service';
import { IconsRegistryService } from './icons-registry.service';
import { WallpaperConfigService } from './wallpaper-config.service';
import { findTargetCellHelper } from '../helpers/find-target-cell';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ContextMenuItemsResolverService {
  private readonly desktopConfigService = inject(DesktopConfigService);
  private readonly wallpaperConfigSettings = inject(WallpaperConfigService);
  private readonly iconsRegistryService = inject(IconsRegistryService);
  private readonly iconsRegistryModalService = inject(IconsRegistryModalService);
  private readonly customActionsService = inject(CustomActionsService);
  private readonly customActionsModalService = inject(CustomActionsModalService);

  resolveContextMenuItems = (event: MouseEvent): ContextMenuDialogItem[] => {
    const config = this.getEffectiveConfig();

    let items: ContextMenuDialogItem[] = [];

    if (config) {
      const containerRef = this.desktopConfigService.openedFolderZone()?.elementRef;
      const isFolder = !!containerRef;

      let localPoint = {
        x: event.clientX,
        y: event.clientY,
      };

      if (containerRef) {
        const containerRect = containerRef.getBoundingClientRect();
        localPoint = {
          x: event.clientX - containerRect.left,
          y: event.clientY - containerRect.top,
        };
      }

      const targetCell = findTargetCellHelper(
        { x: localPoint.x, y: localPoint.y },
        config.zones,
        isFolder,
      );

      if (!this.desktopConfigService.isEditMode()) {
        switch (targetCell?.content_type) {
          case CellContentType.SHORTCUT: {
            return (
              targetCell.content_data.customActions?.map((action) => ({
                id: '0',
                label: action.label,
                callback: () => {
                  this.customActionsService.executeCustomAction(action.id).subscribe();
                },
                invalid: action.invalid,
              })) ?? []
            );
          }
          case CellContentType.FOLDER:
          default: {
            return [
              {
                id: '0',
                label: 'Edit layout',
                callback: () => {
                  this.desktopConfigService.setEditMode(true);
                },
                icon: IMAGES.PENCIL_SQUARE,
              },
              {
                id: '1',
                label: 'Wallpaper settings',
                callback: () => {
                  this.wallpaperConfigSettings.openWallpaperSettings();
                },
                icon: IMAGES.CARD_IMAGE,
              },
              {
                id: '2',
                label: 'Icons registry',
                callback: () => {
                  this.iconsRegistryModalService.openIconsRegistrySettingsModal();
                },
                icon: IMAGES.FILE_EARMARK,
              },
              {
                id: '3',
                label: 'Custom actions',
                callback: () => {
                  this.customActionsModalService.openCustomActionsSettingsModal();
                },
                icon: IMAGES.GEAR,
              },
            ];
          }
        }
      }

      items = [
        {
          id: '0',
          label: 'Save layout',
          icon: IMAGES.FLOPPY,
          callback: () => {
            this.desktopConfigService
              .saveLayoutConfig()
              .pipe(
                tap(() => {
                  this.desktopConfigService.setEditMode(false);
                }),
              )
              .subscribe();
          },
        },
        {
          id: '0',
          label: 'Discard changes',
          icon: IMAGES.X_CIRCLE,
          callback: () => {
            this.desktopConfigService
              .discardLayoutConfigChanges()
              .pipe(
                tap(() => {
                  this.desktopConfigService.setEditMode(false);
                }),
              )
              .subscribe();
          },
        },
      ];

      if (isFolder && !targetCell) {
        return items.map((item, index) => ({ ...item, id: `${index}` }));
      }

      switch (targetCell?.content_type) {
        case null: {
          items.push(
            {
              id: '0',
              label: 'Add icon',
              icon: IMAGES.FILE_EARMARK,
              callback: () => {
                this.desktopConfigService.addIcon(targetCell);
              },
            },
            {
              id: '0',
              label: 'Add folder',
              icon: IMAGES.FOLDER_PLUS,
              callback: () => {
                this.desktopConfigService.addFolder(targetCell);
              },
            },
          );
          break;
        }
        case CellContentType.SHORTCUT: {
          items.push(
            {
              id: '0',
              label: 'Edit shortcut',
              icon: IMAGES.PENCIL,
              callback: () => {
                this.iconsRegistryModalService.openEditIconModal(targetCell.content_data.id);
              },
            },
            {
              id: '0',
              label: 'Delete',
              icon: IMAGES.X_CIRCLE,
              callback: () => {
                (targetCell.content_type as any) = null;
                (targetCell.content_data as any) = null;
              },
            },
          );
          break;
        }
        case CellContentType.FOLDER: {
          items.push({
            id: '0',
            label: 'Rename',
            icon: IMAGES.PENCIL,
            callback: () => {
              this.desktopConfigService.renameFolder(targetCell);
            },
          });
          if (!targetCell.content_data.cells.length)
            items.push({
              id: '0',
              label: 'Delete folder',
              callback: () => {
                (targetCell.content_type as any) = null;
                (targetCell.content_data as any) = null;
              },
            });
          break;
        }
        default: {
          break;
        }
      }
    }

    return items.map((item, index) => ({ ...item, id: `${index}` }));
  };

  private getEffectiveConfig(): { zones: ZoneConfiguration[] } | null {
    const baseConfig = this.desktopConfigService.desktopConfig();
    const openedZone = this.desktopConfigService.openedFolderZone()?.zone;

    if (openedZone) {
      return {
        zones: [openedZone],
      };
    }

    if (baseConfig?.zones)
      return {
        zones: baseConfig.zones,
      };

    return null;
  }
}
