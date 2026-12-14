import {
  Observable,
  catchError,
  distinctUntilChanged,
  fromEvent,
  map,
  merge,
  of,
  startWith,
} from 'rxjs';
import {
  PC_RESOLUTION_AGENT_ENDPOINT,
  PC_RESOLUTION_AGENT_IP,
  PC_RESOLUTION_AGENT_PORT,
} from '../constants/consts';
import { PcAgentResponse, WindowSize } from '../types';

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ResolutionAgentService {
  private readonly eventSource = new EventSource(
    `${PC_RESOLUTION_AGENT_IP}:${PC_RESOLUTION_AGENT_PORT}/${PC_RESOLUTION_AGENT_ENDPOINT}`,
  );

  private readonly message$ = fromEvent<MessageEvent>(this.eventSource, 'message').pipe(
    map((event) => JSON.parse(event.data) as WindowSize),
  );

  private readonly error$ = fromEvent(this.eventSource, 'error').pipe(
    map(() => ({
      width: window.innerWidth,
      height: window.innerHeight,
    })),
  );

  readonly resolution$: Observable<WindowSize> = merge(this.message$, this.error$).pipe(
    startWith({
      width: window.innerWidth,
      height: window.innerHeight,
    }),
    distinctUntilChanged((prev, curr) => prev.width === curr.width && prev.height === curr.height),
  );

  ngOnDestroy() {
    if (this.eventSource) {
      this.eventSource.close();
    }
  }
}
