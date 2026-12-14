import { Icon } from "@shared/icon.model";

export interface PatchIconEndpointResponse {
  msg: string;
  data?: any;
}

export type PatchIconEndpointRequest = Partial<Omit<Icon, "id">>;
