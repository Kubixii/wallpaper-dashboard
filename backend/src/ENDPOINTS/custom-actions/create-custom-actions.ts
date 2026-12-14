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
  method: 'POST',
  path: '/custom-actions',
  callback: async (req, res) => {
    const { body } = req;

    try {
      const validationResult = customActionSchema.safeParse(req.body);

      if (!validationResult.success) {
        const formattedErrors = validationResult.error.flatten();
        console.log(JSON.stringify(validationResult.error.issues, null, 2));
        return res
          .status(400)
          .json({ msg: 'Custom action config has improper structure', data: formattedErrors });
      }

      await getActionsDb().update(({ actions }) => {
        actions.push({
          id: generateUUID(),
          ...body,
          invalid: false,
        });
      });

      res.status(200).json({ msg: 'Custom action has been registered' });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Custom actions registry not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
