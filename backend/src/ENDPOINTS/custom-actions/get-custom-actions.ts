import { CustomAction, CustomActionsRegistry } from '@shared/custom-action.model';
import {
  CustomActionsQueryParams,
  CustomActionsResponse,
} from '@shared/endpoints/custom-actions.model';

import { defineEndpoint } from '../../utils/define-endpoint';
import { env } from 'node:process';
import { getActionsDb } from '../../config/database';

defineEndpoint<void, CustomActionsResponse, void, CustomActionsQueryParams>({
  method: 'GET',
  path: '/custom-actions',
  callback: async (req, res) => {
    const iconId = req.query.iconId;

    try {
      const baseTopic = env.MQTT_CLIENT_BASE_PAYLOAD;

      let actions: CustomAction[] = getActionsDb().data.actions;

      if (iconId) {
        actions = actions.filter((action) => action.iconId === iconId || !action.iconId);
      }

      res.status(200).json({
        msg: 'Custom actions registry found',
        data: {
          baseTopic,
          actions,
        },
      });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Custom actions registry not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
