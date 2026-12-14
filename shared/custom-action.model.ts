// export enum CustomActionType {
//   SHORTCUT = "SHORTCUT",
//   STANDALONE = "STANDALONE",
// }

// export interface CustomActionCommon {
//   id: string;
//   type: CustomActionType;
//   label: string;
//   invalid: boolean;
// }

// export interface CustomActionShortcut extends CustomActionCommon {
//   type: CustomActionType.SHORTCUT;
//   path: string;
// }

// export interface CustomActionStandalone extends CustomActionCommon {
//   type: CustomActionType.STANDALONE;
//   topic: string;
//   payload: string;
// }

// export type CustomAction = CustomActionShortcut | CustomActionStandalone;

// export interface CustomActionsRegistry {
//   actions: CustomAction[];
// }

export enum CustomActionType {
  SHORTCUT = "SHORTCUT",
  STANDALONE = "STANDALONE",
}

export interface CustomActionCommon {
  id: string;
  type: CustomActionType;
  label: string;
  command: string;
  args?: string;
  invalid: boolean;
  iconId: string;
}

export interface CustomActionShortcut extends CustomActionCommon {
  type: CustomActionType.SHORTCUT;
  iconId: string;
}

export interface CustomActionStandalone extends CustomActionCommon {
  type: CustomActionType.STANDALONE;
}

export type CustomAction = CustomActionShortcut | CustomActionStandalone;

export interface CustomActionsRegistry {
  actions: CustomAction[];
}
