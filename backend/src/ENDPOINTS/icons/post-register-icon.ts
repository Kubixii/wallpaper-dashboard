import { Icon, IconRegistry } from '@shared/icon.model';
import { IconRegisterRequest, IconsResponse } from '@shared/endpoints/icons.model';

import { defineEndpoint } from '../../utils/define-endpoint';
import { generateThumbnail } from '../../utils/generate-thumbnail';
import { generateUUID } from '../../utils/generate-uuid';
import { getIconsDb } from '../../config/database';

defineEndpoint<void, IconsResponse, IconRegisterRequest>({
  method: 'POST',
  path: '/icons',
  callback: async (req, res) => {
    const { body } = req;

    try {
      const cleanBase64 = req.body.iconBase64.replace(/^data:image\/\w+;base64,/, '');
      const buffer = Buffer.from(cleanBase64, 'base64');

      const thumbnailBuffer = await generateThumbnail(buffer, 64);

      const base64String = thumbnailBuffer.toString('base64');

      const dataUrl = `data:image/jpeg;base64,${base64String}`;

      const db = getIconsDb();
      db.read();

      db.update((data) => {
        data.icons.push({
          id: generateUUID(),
          ...body,
          iconBase64: dataUrl,
          customActions: [],
          invalid: false,
        });
      });

      return res.status(200).json({ msg: 'Icon has been registered' });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Icons registry not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
