import { Icon, IconRegistry } from '@shared/icon.model';
import { IconRegisterRequest, IconsResponse } from '@shared/endpoints/icons.model';
import { getActionsDb, getIconsDb } from '../../config/database';

import { CustomAction } from '@shared/custom-action.model';
import { IconEditRequestPathParam } from '@shared/endpoints/icon.model';
import { IconResponse } from '@shared/endpoints/icon.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { generateThumbnail } from '../../utils/generate-thumbnail';
import { generateUUID } from '../../utils/generate-uuid';
import { hydrateIconCustomActions } from '../../utils/hydrate-icon-actions';

defineEndpoint<IconEditRequestPathParam, Icon>({
  method: 'GET',
  path: '/icons/:iconId',
  callback: async (req, res) => {
    const { iconId } = req.params;

    try {
      const { icons } = getIconsDb().data;

      const foundIcon = icons.find((icon) => icon.id === iconId);

      if (!foundIcon) {
        return res.status(404).json({ msg: 'Icon has not been found' });
      }

      const { actions }: { action: CustomAction[] } = getActionsDb().data;

      const hydratedIcon = hydrateIconCustomActions(foundIcon, actions);

      res.status(200).json({ msg: 'Icon has been found', data: hydratedIcon });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Icons registry not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
