import { Icon } from "../icon.model";

export interface IconRegisterRequest {
  name: string;
  path: string;
  extension: string;
  iconBase64: string;
}

export interface IconsResponse {
  msg: string;
  data?: Icon[];
}
