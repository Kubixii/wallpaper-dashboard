import {
  MarkIconInvalidEndpointRequest,
  MarkIconInvalidEndpointResponse,
} from '@shared/endpoints/mark-icon-invalid.model';

import { IconRegistry } from '@shared/icon.model';
import { RemoveIconEndpointResponse } from '@shared/endpoints/remove-icon.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { getIconsDb } from '../../config/database';

defineEndpoint<string, MarkIconInvalidEndpointResponse, MarkIconInvalidEndpointRequest>({
  method: 'PATCH',
  path: '/icons/:iconId',
  callback: async (req, res) => {
    const { body } = req;
    const { iconId } = req.params;

    try {
      const db = getIconsDb();
      db.read();

      const iconIndex = db.data.icons.findIndex((icon) => icon.id === iconId);

      if (iconIndex === -1) {
        return res.status(404).json({ msg: `Icon with id ${iconId} not found` });
      }

      let responseIcon;

      db.update((data) => {
        const customActions = body?.customActions.map((action) => action.id);
        data.icons[iconIndex] = {
          ...data.icons[iconIndex],
          ...body,
          customActions,
        };
        responseIcon = data.icons[iconIndex];
      });

      return res.status(200).json({ msg: 'Icons marked as invalid', data: responseIcon });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Icons registry not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
