import { CustomAction } from "@shared/custom-action.model";
import { Icon } from "../icon.model";

export interface IconEditRequest {
  name: string;
  path: string;
  customActions: CustomAction[];
}

export interface IconEditRequestPathParam {
  iconId: string;
}

export interface IconResponse {
  msg: string;
  data?: Icon;
}
