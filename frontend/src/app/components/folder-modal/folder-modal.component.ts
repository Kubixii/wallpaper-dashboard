import {
  CdkDragDrop,
  CdkDropList,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { Cell, ZoneConfiguration } from '@shared/desktop.model';
import {
  Component,
  ElementRef,
  OnInit,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  MODAL_CONTEXT,
  MODAL_INSTANCE,
  PortalInstance,
} from 'src/app/core/components/portal/portal-context.provider';
import { switchMap, timer } from 'rxjs';

import { CellDropStrategyService } from 'src/app/core/services/cell-drop-strategy.service';
import { ComponentRegistryService } from 'src/app/core/services/component-registry.service';
import { DesktopConfigService } from 'src/app/core/services/desktop-config.service';
import { FolderModalContext } from './folder-modal.types';
import { NgComponentOutlet } from '@angular/common';

@Component({
  selector: 'app-folder-modal',
  imports: [NgComponentOutlet, CdkDropList],
  templateUrl: './folder-modal.component.html',
  styleUrl: './folder-modal.component.scss',
  host: {
    '(click)': 'onBackdropInteraction($event)',
  },
})
export class FolderModalComponent implements OnInit {
  readonly instance = inject<PortalInstance>(MODAL_INSTANCE);
  readonly context = inject<FolderModalContext>(MODAL_CONTEXT);

  private readonly dropStrategyService = inject(CellDropStrategyService);
  private readonly desktopConfigService = inject(DesktopConfigService);
  protected readonly elementRef = inject(ElementRef);
  private readonly componentRegistryService = inject(ComponentRegistryService);
  private readonly element = viewChild<ElementRef<HTMLDivElement>>('element');

  protected readonly desktopZone = this.componentRegistryService.get('DesktopZone');
  readonly isEditMode = this.desktopConfigService.isEditMode;

  readonly currentZone = computed(() => this.desktopConfigService.openedFolderZone()?.zone ?? null);

  readonly currentX = signal<number>(0);
  readonly currentY = signal<number>(0);
  readonly currentWidth = signal<number>(0);
  readonly currentHeight = signal<number>(0);

  readonly current_x_start = computed(() => this.currentX());
  readonly current_y_start = computed(() => this.currentY());
  readonly current_x_end = computed(() => this.currentX() + this.currentWidth());
  readonly current_y_end = computed(() => this.currentY() + this.currentHeight());

  protected readonly visible = signal<boolean>(true);

  readonly dynamicZoneConfig = computed<ZoneConfiguration | null>(() => {
    const baseZone = this.currentZone();
    if (baseZone)
      return {
        ...baseZone,
        x: this.currentX(),
        y: this.currentY(),
        zoneWidth: this.currentWidth(),
        zoneHeight: this.currentHeight(),
        cellsCount: baseZone.cells?.length || 0,
        cells: [...(baseZone.cells.map((cell, index) => ({ ...cell, cell_id: `${index}` })) || [])],
      };
    return null;
  });

  readonly zoneInputs = computed(() => {
    const config = this.dynamicZoneConfig();
    const editMode = this.isEditMode();
    const element = this.elementRef;

    return {
      zoneConfig: config,
      desktopContainer: element,
      isEditMode: editMode,
      isFolder: true,
    };
  });

  constructor() {
    this.initDimensions();

    effect(() => {
      const currentZone = this.currentZone();
      if (currentZone) {
        const cellsCount = currentZone.cells?.length || 0;

        untracked(() => {
          this.onItemsChanged(cellsCount);
        });
      }
    });

    effect(() => {
      const divNative = this.element()?.nativeElement;
      if (divNative) {
        this.desktopConfigService.setOpenedFolder({
          elementRef: divNative,
          zone: this.context.zone(),
          rect: {
            x_start: this.current_x_start,
            y_start: this.current_y_start,
            x_end: this.current_x_end,
            y_end: this.current_y_end,
          },
        });
      }
    });
  }

  ngOnInit(): void {
    this.desktopConfigService.setOpenedFolder({
      elementRef: undefined,
      zone: this.context.zone(),
      rect: {
        x_start: this.current_x_start,
        y_start: this.current_y_start,
        x_end: this.current_x_end,
        y_end: this.current_y_end,
      },
    });

    this.instance.onDestroy({
      type: 'observable',
      callback: () => {
        this.visible.set(false);
        this.desktopConfigService.setOpenedFolder(null);
        return this.instance.destroyType().pipe(switchMap(() => timer(100)));
      },
    });
  }

  onBackdropInteraction(event: Event): void {
    if ((event.target as HTMLElement).nodeName.toLowerCase() === 'app-folder-modal')
      this.instance.reject();
  }

  private initDimensions(): void {
    const { x, y, width, height } = this.context;
    this.currentX.set(x);
    this.currentY.set(y);
    this.currentWidth.set(width);
    this.currentHeight.set(height);
  }

  onItemsChanged(newCellsCount: number): void {
    const value = this.currentZone();
    if (value) {
      const cellWidth = value.cellWidth ?? 100;
      const cellHeight = value.cellHeight ?? 100;
      const cellGap = value.cellGap ?? 10;
      const maxColumns = value.maxColumns ?? 3;
      const padding = 32;

      const safeCellsCount = Math.max(1, newCellsCount);

      const cols = Math.max(1, Math.min(safeCellsCount, maxColumns));
      const rows = Math.ceil(safeCellsCount / cols);

      let newWidth = cols * cellWidth + (cols - 1) * cellGap + padding;
      let newHeight = rows * cellHeight + (rows - 1) * cellGap + padding;

      const containerWidth =
        this.desktopConfigService.desktopConfig()?.totalWidth || window.innerWidth;
      const containerHeight =
        this.desktopConfigService.desktopConfig()?.totalHeight || window.innerHeight;
      const edgeMargin = 16;

      const maxPossibleWidth = containerWidth - 2 * edgeMargin;
      const maxPossibleHeight = containerHeight - 2 * edgeMargin;

      newWidth = Math.min(newWidth, maxPossibleWidth);
      newHeight = Math.min(newHeight, maxPossibleHeight);

      const currentCenterX = this.currentX() + this.currentWidth() / 2;
      const currentCenterY = this.currentY() + this.currentHeight() / 2;

      let newX = currentCenterX - newWidth / 2;
      let newY = currentCenterY - newHeight / 2;

      if (newX < edgeMargin) {
        newX = edgeMargin;
      } else if (newX + newWidth > containerWidth - edgeMargin) {
        newX = containerWidth - edgeMargin - newWidth;
      }

      if (newY < edgeMargin) {
        newY = edgeMargin;
      } else if (newY + newHeight > containerHeight - edgeMargin) {
        newY = containerHeight - edgeMargin - newHeight;
      }

      this.applyNewBounds(
        Math.round(newX),
        Math.round(newY),
        Math.round(newWidth),
        Math.round(newHeight),
      );
    }
  }

  private applyNewBounds(x: number, y: number, width: number, height: number): void {
    this.currentX.set(x);
    this.currentY.set(y);
    this.currentWidth.set(width);
    this.currentHeight.set(height);
  }

  onFolderDrop(event: CdkDragDrop<Cell[] | undefined>) {
    if (!event.isPointerOverContainer) {
      return;
    }

    if (event.previousContainer === event.container && event.container.data) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);

      this.dropStrategyService.handleReorderInsideFolder(event.container.data);
    }
  }
}
