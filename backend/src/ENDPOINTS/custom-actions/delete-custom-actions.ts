import {
  CustomActionPathParam,
  CustomActionsResponse,
} from '@shared/endpoints/custom-actions.model';

import { CustomActionsRegistry } from '@shared/custom-action.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { getActionsDb } from '../../config/database';

defineEndpoint<CustomActionPathParam, CustomActionsResponse>({
  method: 'DELETE',
  path: '/custom-actions/:actionId',
  callback: async (req, res) => {
    const { actionId } = req.params;
    try {
      const db = getActionsDb();

      await db.update((data) => {
        data.actions = data.actions.filter((action) => action.id !== actionId);
      });

      res.status(200).json({ msg: 'Custom actions registry updated', data: db.data.actions });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Custom actions registry not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
