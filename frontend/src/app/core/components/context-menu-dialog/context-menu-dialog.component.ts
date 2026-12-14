import { AfterViewInit, Component, ElementRef, inject, signal } from '@angular/core';
import { ContextMenuDialogContext, ContextMenuDialogItem } from './context-menu-dialog.types';
import { MODAL_CONTEXT, MODAL_INSTANCE, PortalInstance } from '../portal/portal-context.provider';

@Component({
  selector: 'app-context-menu-dialog',
  imports: [],
  templateUrl: './context-menu-dialog.component.html',
  styleUrl: './context-menu-dialog.component.scss',
  host: {
    '(mousedown)': 'onBackdropInteraction($event)',
  },
})
export class ContextMenuDialogComponent implements AfterViewInit {
  readonly instance = inject<PortalInstance>(MODAL_INSTANCE);
  readonly context = inject<ContextMenuDialogContext>(MODAL_CONTEXT);
  private readonly elementRef = inject(ElementRef);

  readonly animationDirection = signal<'up' | 'down'>('down');

  ngAfterViewInit(): void {
    this.adjustPosition();
  }

  private adjustPosition(): void {
    const nativeElement =
      this.elementRef.nativeElement.querySelector('.context-menu') || this.elementRef.nativeElement;
    const menuRect = nativeElement.getBoundingClientRect();

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let x = this.context.x;
    let y = this.context.y;
    let direction: 'up' | 'down' = 'down';
    const padding = 10;

    if (x + menuRect.width > viewportWidth - padding) {
      x = viewportWidth - menuRect.width - padding;
      direction = 'up';
    }

    if (y + menuRect.height > viewportHeight - padding) {
      y = viewportHeight - menuRect.height - padding;
      direction = 'down';
    }

    x = Math.max(padding, x);
    y = Math.max(padding, y);

    this.animationDirection.set(direction);

    nativeElement.style.left = `${x}px`;
    nativeElement.style.top = `${y}px`;
    nativeElement.style.visibility = 'visible';
  }

  onBackdropInteraction(event: Event): void {
    if ((event.target as HTMLElement).nodeName.toLowerCase() === 'app-context-menu-dialog')
      this.instance.reject();
  }

  menuItemClicked(menuItem: ContextMenuDialogItem): void {
    menuItem.callback();
    this.instance.resolve();
  }
}
