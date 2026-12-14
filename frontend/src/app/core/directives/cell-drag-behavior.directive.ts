import { CdkDrag, CdkDragEnd, CdkDragMove, CdkDragStart, Point } from '@angular/cdk/drag-drop';
import {
  DestroyRef,
  Directive,
  ElementRef,
  HostListener,
  inject,
  input,
  output,
} from '@angular/core';

import { Cell } from '@shared/desktop.model';
import { CellDropStrategyService } from '../services/cell-drop-strategy.service';
import { DesktopConfigService } from '../services/desktop-config.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Directive({
  selector: '[appCellDragBehavior]',
  standalone: true,
  host: {
    '(cdkDragStarted)': 'onDragStarted($any($event))',
    '(cdkDragMoved)': 'onDragMoved($any($event))',
    '(cdkDragEnded)': 'onDragEnded($any($event))',
  },
})
export class CellDragBehaviorDirective {
  public readonly cell = input.required<Cell>({ alias: 'appCellDragBehavior' });
  public readonly dragStartData = output<{ id: string; x: number; y: number }>();
  public readonly hoveredCellChange = output<Cell | null>();
  public readonly dragEnded = output<void>();

  private readonly desktopConfigService = inject(DesktopConfigService);
  private dropStrategyService = inject(CellDropStrategyService);
  private elementRef = inject(ElementRef);

  onDragStarted(event: CdkDragStart): void {
    this.desktopConfigService.setCellMoving(true);
    const draggedCell = this.cell();
    const { x, y } = event.source.element.nativeElement.getBoundingClientRect();
    this.dragStartData.emit({ id: draggedCell.cell_id, x, y });
  }

  onDragMoved(event: CdkDragMove): void {
    const draggedCell = this.cell();
    const targetCell = this.desktopConfigService.findTargetCell(event.pointerPosition);

    if (targetCell) {
      const isTargetEmpty = targetCell.content_type === null && targetCell.content_data === null;
      const isTargetTheSource =
        targetCell.content_type === draggedCell.content_type &&
        JSON.stringify(targetCell.content_data) === JSON.stringify(draggedCell.content_data);

      if (isTargetEmpty || isTargetTheSource) {
        this.hoveredCellChange.emit(targetCell);
      } else {
        this.hoveredCellChange.emit(null);
      }
    } else {
      this.hoveredCellChange.emit(null);
    }
  }

  onDragEnded(event: CdkDragEnd): void {
    const el = this.elementRef.nativeElement;
    el.style.transition = 'transform 250ms cubic-bezier(0, 0, 0.2, 1)';

    requestAnimationFrame(() => {
      el.style.transition = '';
      this.desktopConfigService.setCellMoving(false);
      const draggedCell = this.cell();
      const dropPoint = event.dropPoint;
      const targetCell = this.desktopConfigService.findTargetCell(dropPoint);

      const dropAction = this.dropStrategyService.resolve({
        draggedCell,
        targetCell,
        sourceFolder: this.desktopConfigService.openedFolderZone(),
      });

      dropAction();

      this.hoveredCellChange.emit(null);
      this.dragEnded.emit();
      draggedCell.dragOffset = { x: 0, y: 0 };
      event.source._dragRef.reset();
    });
  }
}
