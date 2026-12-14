import { CustomAction, CustomActionType } from "../custom-action.model";

export interface CustomActionsResponse {
  msg: string;
  data?: CustomActionResponseData;
}

export interface CustomActionResponseData {
  baseTopic: string;
  actions: CustomAction[];
}

export interface CustomActionRegisterRequest {
  type: CustomActionType;
  label: string | null | undefined;
  command: string | null | undefined;
  args: string | null | undefined;
  iconId: string | null | undefined;
  invalid: boolean;
}

export interface CustomActionPathParam {
  actionId: string;
}

export interface CustomActionResponse {
  msg: string;
}

export interface CustomActionsQueryParams {
  iconId: string;
}
