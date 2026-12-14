import { IconRegistry } from '@shared/icon.model';
import { IconsResponse } from '@shared/endpoints/icons.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { getIconsDb } from '../../config/database';

defineEndpoint<void, IconsResponse>({
  method: 'GET',
  path: '/icons',
  callback: async (req, res) => {
    try {
      const { icons }: IconRegistry = getIconsDb().data;

      res.status(200).json({ msg: 'Icons registry found', data: icons });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Icons registry not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
