import { Injectable, signal } from '@angular/core';
import { fromEvent, map } from 'rxjs';

import { toSignal } from '@angular/core/rxjs-interop';

export interface LivelySystemInfo {
  CpuLoad?: number;
  RamLoad?: number;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root',
})
export class LivelyApiService {
  readonly audioData = signal<number[]>(new Array(128).fill(0));
  readonly systemInfo = signal<any>(null);

  constructor() {
    this.listenToLivelyMessages();
  }

  private listenToLivelyMessages(): void {
    window.addEventListener('message', (event) => {
      const data = event.data;
      if (!data || !data.type) return;

      if (data.type === 'lively-audio') {
        this.audioData.set(data.payload);
      }

      if (data.type === 'lively-system') {
        try {
          const parsed = typeof data.payload === 'string' ? JSON.parse(data.payload) : data.payload;
          this.systemInfo.set(parsed);
        } catch (e) {}
      }
    });
  }
}
