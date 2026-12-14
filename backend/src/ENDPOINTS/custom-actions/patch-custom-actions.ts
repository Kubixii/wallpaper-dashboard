import { IconRegistry } from '@shared/icon.model';
import { MarkCustomActionInvalidEndpointResponse } from '@shared/endpoints/marc-custom-action-invalid.model';
import { RemoveIconEndpointResponse } from '@shared/endpoints/remove-icon.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { getActionsDb } from '../../config/database';

defineEndpoint<string, MarkCustomActionInvalidEndpointResponse>({
  method: 'PATCH',
  path: '/custom-actions/:actionId',
  callback: async (req, res) => {
    const { actionId } = req.params;
    const { body } = req;
    try {
      const db = await getActionsDb();

      const actionExists = db.data.actions.some((a) => a.id === actionId);

      if (!actionExists) {
        return res.status(404).json({ error: `No action with id ${actionId}` });
      }

      await db.update((data) => {
        const action = data.actions.find((action) => action.id === actionId);
        if (action) {
          Object.assign(action, body);
        }
      });

      const responseAction = db.data.actions.find((a) => a.id === actionId);

      res.status(200).json({ msg: 'Custom action updated', data: responseAction });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Custom actions registry not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
