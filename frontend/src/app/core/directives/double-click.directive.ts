import { Directive, HostListener, output } from '@angular/core';
import { Subject, buffer, debounceTime, filter } from 'rxjs';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Directive({
  selector: '[appDoubleClick]',
  standalone: true,
})
export class DoubleClickDirective {
  onDoubleClick = output<void>();
  onDoubleClickLocal?: () => void;

  private click$ = new Subject<void>();
  private readonly DOUBLE_CLICK_THRESHOLD = 250;

  constructor() {
    this.click$
      .pipe(
        buffer(this.click$.pipe(debounceTime(this.DOUBLE_CLICK_THRESHOLD))),
        filter((clicks) => clicks.length >= 2),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.onDoubleClick.emit();
        if (this.onDoubleClickLocal) this.onDoubleClickLocal();
      });
  }

  @HostListener('click')
  onClick() {
    this.click$.next();
  }
}
