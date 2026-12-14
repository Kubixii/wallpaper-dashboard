import { CustomAction } from "./custom-action.model";

export type Icon = {
  id: string;
  name: string;
  path: string;
  extension: string;
  iconBase64: string;
  invalid: boolean;
  customActions?: CustomAction[];
};

export type IconRegistry = {
  icons: Icon[];
};
