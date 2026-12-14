import { Component, OnInit, inject, input, model } from '@angular/core';

import { DesktopConfigService } from 'src/app/core/services/desktop-config.service';
import { DoubleClickDirective } from 'src/app/core/directives/double-click.directive';
import { Icon } from '@shared/icon.model';
import { MISSING_ICON_KEY } from '@shared/desktop.model';
import { NgOptimizedImage } from '@angular/common';
import { ShortcutCellService } from './shortcut-cell.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { tap } from 'rxjs';

@Component({
  selector: 'app-shortcut-cell',
  imports: [DoubleClickDirective],
  templateUrl: './shortcut-cell.component.html',
  styleUrl: './shortcut-cell.component.scss',
  host: {
    '[class.icon-clicked]': 'iconSingleClicked()',
    '[class.placeholder]': 'isPlaceholder()',
    '[class.invalid]': 'icon().invalid',
    '(click)': 'iconSingleClick()',
  },
  hostDirectives: [DoubleClickDirective],
})
export class ShortcutCellComponent {
  readonly icon = input.required<Icon>();
  readonly isReadonly = input<boolean>(false);
  readonly isPlaceholder = input<boolean>(false);
  readonly iconSingleClicked = model<boolean>();

  private readonly shortcutCellService = inject(ShortcutCellService);
  private readonly doubleClickDirective = inject(DoubleClickDirective);
  private readonly desktopConfigService = inject(DesktopConfigService);

  iconDoubleClick = (): void => {
    if (!this.isReadonly() && !this.icon().id.includes(MISSING_ICON_KEY) && !this.icon().invalid)
      this.shortcutCellService.executeShortcut(this.icon().id).subscribe();
  };

  constructor() {
    this.desktopConfigService.documentClick$
      .pipe(
        takeUntilDestroyed(),
        tap(() => {
          this.iconSingleClicked.set(false);
        }),
      )
      .subscribe();

    this.doubleClickDirective.onDoubleClickLocal = this.iconDoubleClick;
  }

  iconSingleClick(data = this.iconSingleClicked()) {
    if (!this.isReadonly()) this.iconSingleClicked.update((clicked) => !clicked);
  }
}
