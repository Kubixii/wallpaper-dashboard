import { Directive, ElementRef, inject, input, output } from '@angular/core';
import { filter, switchMap, takeUntil } from 'rxjs/operators';
import { fromEvent, merge, timer } from 'rxjs';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Directive({
  selector: '[appHoldRepeat]',
  standalone: true,
})
export class HoldRepeatDirective {
  readonly initialDelay = input<number>(500);
  readonly repeatInterval = input<number>(100);
  readonly repeat = output<void>();

  private readonly element = inject(ElementRef).nativeElement;

  constructor() {
    const pointerDown$ = fromEvent<PointerEvent>(this.element, 'pointerdown').pipe(
      filter((event) => event.button === 0),
    );

    const pointerUp$ = merge(
      fromEvent<PointerEvent>(window, 'pointerup'),
      fromEvent<PointerEvent>(window, 'pointercancel'),
      fromEvent<PointerEvent>(this.element, 'pointerleave'),
    );

    pointerDown$
      .pipe(
        switchMap(() => {
          this.repeat.emit();
          return timer(this.initialDelay(), this.repeatInterval()).pipe(takeUntil(pointerUp$));
        }),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.repeat.emit();
      });
  }
}
