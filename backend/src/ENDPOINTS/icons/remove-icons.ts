import { IconRegistry } from '@shared/icon.model';
import { RemoveIconEndpointResponse } from '@shared/endpoints/remove-icon.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { getIconsDb } from '../../config/database';

defineEndpoint<string, RemoveIconEndpointResponse>({
  method: 'DELETE',
  path: '/icons/:iconId',
  callback: async (req, res) => {
    const { iconId } = req.params;
    try {
      const db = getIconsDb();
      db.read();

      db.update((data) => {
        data.icons = data.icons.filter((icon) => icon.id !== iconId);
      });

      return res.status(200).json({ msg: 'Icons registry updated', data: db.data.icons });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Icons registry not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});
