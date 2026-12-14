import {
  CustomActionRegisterRequest,
  CustomActionsResponse,
} from '@shared/endpoints/custom-actions.model';

import { CustomActionsRegistry } from '@shared/custom-action.model';
import { customActionSchema } from './custom-actions-zod.schema';
import { defineEndpoint } from '../../utils/define-endpoint';
import { generateUUID } from '../../utils/generate-uuid';
import { getActionsDb } from '../../config/database';

defineEndpoint<void, CustomActionsResponse, CustomActionRegisterRequest>({
  method: 'PUT',
  path: '/custom-actions/:actionId',
  callback: async (req, res) => {
    const { body } = req;
    const { actionId } = req.params;

    try {
      const validationResult = customActionSchema.safeParse(body);

      if (!validationResult.success) {
        const formattedErrors = validationResult.error.flatten();
        console.log(JSON.stringify(validationResult.error.issues, null, 2));
        return res
          .status(400)
          .json({ msg: 'Custom action config has improper structure', data: formattedErrors });
      }

      const db = getActionsDb();
      db.read();

      const actionIndex = db.data.actions.findIndex((a) => a.id === actionId);

      if (actionIndex === -1) {
        return res.status(404).json({ error: `No action with id ${actionId}` });
      }

      db.update((data) => {
        data.actions[actionIndex] = {
          ...data.actions[actionIndex],
          ...body,
        };
      });

      return res.status(200).json({ msg: 'Custom action has been updated' });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Custom actions registry not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
