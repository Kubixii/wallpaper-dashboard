import { Icon, IconRegistry } from '@shared/icon.model';
import { IconEditRequest, IconResponse } from '@shared/endpoints/shortcut.model';
import { IconRegisterRequest, IconsResponse } from '@shared/endpoints/icons.model';

import { IconEditRequestPathParam } from '@shared/endpoints/icon.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { generateThumbnail } from '../../utils/generate-thumbnail';
import { generateUUID } from '../../utils/generate-uuid';
import { getIconsDb } from '../../config/database';
import z from 'zod';

const customActionSchema = z.object({
  label: z.string(),
  topic: z.string(),
  payload: z.string(),
});

const iconSchema = z.object<IconEditRequest>({
  name: z.string(),
  path: z.string(),
  customActions: z.array(customActionSchema),
});

defineEndpoint<IconEditRequestPathParam, IconResponse, IconEditRequest>({
  method: 'PUT',
  path: '/icons/:iconId',
  callback: async (req, res) => {
    const { body } = req;
    const { iconId } = req.params;

    try {
      const validationResult = iconSchema.safeParse(req.body);

      if (!validationResult.success) {
        const formattedErrors = validationResult.error.flatten();
        console.log(JSON.stringify(validationResult.error.issues, null, 2));
        return res
          .status(400)
          .json({ msg: 'Icon config has improper structure', data: formattedErrors });
      }

      const db = getIconsDb();
      db.read();

      const iconIndex = db.data.icons.findIndex((icon) => icon.id === iconId);

      if (iconIndex === -1) {
        return res.status(404).json({ msg: `Icon with id ${iconId} not found` });
      }

      let modifiedIcon: Icon;

      db.update((data) => {
        const modified = {
          ...data.icons[iconIndex],
          name: body.name,
          path: body.path,
          customActions: body.customActions ?? [],
        };
        data.icons[iconIndex] = modified;
        modifiedIcon = modified;
      });

      return res.status(200).json({ msg: 'Icon has been updated', data: modifiedIcon! });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Icons registry not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
