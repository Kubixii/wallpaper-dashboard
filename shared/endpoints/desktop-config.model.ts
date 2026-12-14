import { DesktopConfiguration } from "@shared/desktop.model";
import { JsonOf } from "@shared/json.utils";

// GET
export interface DesktopConfigQueryParams {
  desktopId: string;
}

export interface DesktopConfigResponse {
  msg: string;
  data?: any;
}

// POST
export interface RegisterDesktopConfigZone {
  zoneWidth: number; // @default full width
  scale: number; // @default 1
  baseWidth: number; // @default 64
  baseHeight: number; // @default 64
  gap: number; // @default 16
}

export interface RegisterDesktopConfigRequest {
  availableWidth: number;
  availableHeight: number;
  zones: RegisterDesktopConfigZone[];
}

export interface RegisterDesktopConfigResponse {
  msg: string;
  data?: DesktopConfiguration;
}
