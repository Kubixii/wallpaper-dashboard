import {
  ExecuteIconEndpointRequest,
  ExecuteIconEndpointResponse,
} from '@shared/endpoints/execute-icon.model';

import { IconRegistry } from '@shared/icon.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { getIconsDb } from '../../config/database';
import { publishCommandMqtt } from '../../utils/publish-command-mqtt';

defineEndpoint<ExecuteIconEndpointPathParams, ExecuteIconEndpointResponse>({
  method: 'POST',
  path: '/icons/:iconId/execute',
  callback: async (req, res) => {
    try {
      const { iconId } = req.params;

      if (!iconId) {
        return res.status(400).json({ msg: 'No required parameter: id' });
      }

      const db = getIconsDb();
      db.read();

      const icon = db.data.icons.find((icon) => icon.id === iconId);

      if (!icon) {
        return res.status(404).json({ msg: `Icon with id ${iconId} not found` });
      }

      await publishCommandMqtt(icon.path, `/icons/${icon.id}`);

      console.log('MQTT Message sent successfully for icon!');
      return res.status(200).json({ msg: 'Action executed successfully' });
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Icons registry not found' });
      }

      console.error('An error occurred while processing the request:', error);
      return res.status(500).json({ msg: 'Internal Server Error' });
    }
  },
});
