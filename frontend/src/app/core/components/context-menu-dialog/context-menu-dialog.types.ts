export interface ContextMenuDialogContext {
  x: number;
  y: number;
  menuItems: ContextMenuDialogItem[];
}

export interface ContextMenuDialogItem {
  id: string;
  label: string;
  callback: () => void;
  icon?: string;
  invalid?: boolean;
}
