import {
  CustomActionPathParam,
  CustomActionResponse,
} from '@shared/endpoints/custom-actions.model';

import { CustomActionType } from '@shared/custom-action.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { getActionsDb } from '../../config/database';
import { publishCommandMqtt } from '../../utils/publish-command-mqtt';

defineEndpoint<CustomActionPathParam, CustomActionResponse>({
  method: 'POST',
  path: '/custom-actions/:actionId/execute',
  callback: async (req, res) => {
    try {
      const { actionId } = req.params;

      if (!actionId) {
        return res.status(400).json({ msg: 'No required parameter: actionId' });
      }

      const db = getActionsDb();
      db.read();

      const action = db.data.actions.find((action) => action.id === actionId);

      if (!action) {
        return res.status(404).json({ msg: `Action with id ${actionId} not found` });
      }

      await publishCommandMqtt(action.command, `/custom-actions/${action.id}`, action.args || '');

      console.log(`MQTT Message sent successfully for action: ${action.id}`);
      return res.status(200).json({ msg: 'Action executed successfully' });
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Custom actions registry not found' });
      }

      console.error('An error occurred while processing the request:', error);
      return res.status(500).json({ msg: 'Internal Server Error' });
    }
  },
});
