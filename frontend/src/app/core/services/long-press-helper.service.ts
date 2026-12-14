import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LongPressHelperService {
  private readonly _canLongPress = signal<boolean>(true);

  readonly canLongPress = this._canLongPress.asReadonly();

  setCanLongPress(value: boolean): void {
    this._canLongPress.set(value);
  }
}
