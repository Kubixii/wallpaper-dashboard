import { ElementRef, ModelSignal, Signal } from '@angular/core';

import { ZoneConfiguration } from '@shared/desktop.model';

export type WindowSize = {
  width: number;
  height: number;
};

export type PcAgentResponse = {
  data: string;
};

export type OpenedFolderData = {
  elementRef: HTMLDivElement | undefined;
  zone: ZoneConfiguration;
  rect: {
    x_start: Signal<number>;
    y_start: Signal<number>;
    x_end: Signal<number>;
    y_end: Signal<number>;
  };
} | null;

export interface DropContext {
  draggedCell: any;
  targetCell: any | null;
  sourceFolder?: OpenedFolderData;
}
