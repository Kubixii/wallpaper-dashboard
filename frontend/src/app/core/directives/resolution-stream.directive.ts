import { Directive, inject, signal } from '@angular/core';

import { ResolutionAgentService } from '../services/resolution-agent.service';
import { toSignal } from '@angular/core/rxjs-interop';

@Directive({
  selector: '[ResolutionStream]',
})
export class ResolutionStreamDirective {
  private readonly resolutionService = inject(ResolutionAgentService);

  readonly screenSize = toSignal(this.resolutionService.resolution$, {
    initialValue: {
      width: window.innerWidth,
      height: window.innerHeight,
    },
  });

  readonly screenSize$ = this.resolutionService.resolution$;
}
