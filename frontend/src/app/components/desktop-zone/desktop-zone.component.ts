import { Cell, ZoneConfiguration } from '@shared/desktop.model';
import { Component, ElementRef, computed, input, signal } from '@angular/core';

import { CellDragBehaviorDirective } from 'src/app/core/directives/cell-drag-behavior.directive';
import { ComponentRegistryService } from 'src/app/core/services/component-registry.service';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { IconWrapperComponent } from '../icon-wrapper/icon-wrapper.component';

@Component({
  selector: 'app-desktop-zone',
  imports: [IconWrapperComponent, DragDropModule, CellDragBehaviorDirective],
  templateUrl: './desktop-zone.component.html',
  styleUrl: './desktop-zone.component.scss',
  host: {
    '[style.--zone-width.px]': 'zoneConfig().zoneWidth',
    '[style.--zone-height.px]': 'zoneConfig().zoneHeight',
    '[style.--cell-width.px]': 'zoneConfig()?.cellWidth',
    '[style.--cell-height.px]': 'zoneConfig()?.cellHeight',
    '[style.--gap.px]': 'zoneConfig()?.cellGap',
  },
})
export class DesktopZoneComponent {
  readonly zoneConfig = input.required<ZoneConfiguration>();
  readonly desktopContainer = input.required<ElementRef>();
  readonly isEditMode = input.required<boolean>();

  readonly isFolder = input<boolean>(false);

  readonly activeHoverCell = signal<Cell | null>(null);
  readonly draggingCell = signal<{ id: string; x: number; y: number } | null>(null);

  constructor(componentRegistryService: ComponentRegistryService) {
    componentRegistryService.register('DesktopZone', DesktopZoneComponent);
  }

  updateDraggingCellPlaceholder(element: HTMLDivElement, event: any): void {
    this.draggingCell.set({ id: event.id, x: element.offsetLeft, y: element.offsetTop });
  }

  onDragEnd(): void {
    this.draggingCell.set(null);
    this.activeHoverCell.set(null);
  }
}
