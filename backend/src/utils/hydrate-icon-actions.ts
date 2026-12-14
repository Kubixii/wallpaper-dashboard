import { CustomAction } from '@shared/custom-action.model';
import { Icon } from '@shared/icon.model';

export function hydrateIconCustomActions(icon: StoredIcon, allActions: CustomAction[]): Icon {
  if (!icon?.customActions || icon?.customActions.length === 0) {
    return { ...icon, customActions: [] };
  }

  const actionsMap = new Map(allActions?.map((action) => [action.id, action]));

  const hydratedActions = icon.customActions.map((actionId): CustomAction => {
    return (
      actionsMap.get(actionId) ?? {
        id: actionId,
        label: 'DELETED ACTION',
        topic: '',
        payload: '',
        invalid: true,
      }
    );
  });

  return {
    ...icon,
    customActions: hydratedActions,
  };
}
