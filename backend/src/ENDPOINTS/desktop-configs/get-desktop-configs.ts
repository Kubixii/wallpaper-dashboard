import {
  Cell,
  CellContentType,
  DesktopConfiguration,
  MISSING_ICON_KEY,
} from '@shared/desktop.model';
import { CustomAction, CustomActionsRegistry } from '@shared/custom-action.model';
import {
  DesktopConfigQueryParams,
  DesktopConfigResponse,
} from '@shared/endpoints/desktop-config.model';
import { Icon, IconRegistry } from '@shared/icon.model';
import { getActionsDb, getGridDb, getIconsDb } from '../../config/database';

import { defineEndpoint } from '../../utils/define-endpoint';
import { hydrateIconCustomActions } from '../../utils/hydrate-icon-actions';

defineEndpoint<DesktopConfigQueryParams, DesktopConfigResponse>({
  method: 'GET',
  path: '/desktop-configs/:desktopId',
  callback: async (req, res) => {
    const path = req.params.desktopId;

    try {
      const contents = getGridDb(path).data;
      const { icons }: IconRegistry = getIconsDb().data;
      const { actions }: CustomActionsRegistry = getActionsDb().data;

      if (!contents) {
        const err = new Error('ENOENT: no such file or directory');
        err.code = 'ENOENT';
        throw err;
      }

      const iconsMap = new Map<string, Icon>(icons.map((icon) => [icon.id, icon]));

      const hydratedConfig = hydrateDesktopConfiguration(contents, iconsMap, actions);

      return res.status(200).json({
        msg: 'Layout config found',
        data: hydratedConfig,
      });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Layout config not found' });
      }
      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});

const DEFAULT_ICON: Icon = {
  id: '',
  extension: '.void',
  path: '',
  name: 'MISSING',
  iconBase64:
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAACXBIWXMAAB2HAAAdhwGP5fFlAAAAGXRFWHRTb2Z0d2FyZQB3d3cuaW5rc2NhcGUub3Jnm+48GgAAAqVJREFUWIW918lrFUsUBvBfZ+FEnECDgmM0iuC4iiCo0aVrUf8UXenmPRDXgqIrB3Dxls+F4ICiERUcIrhxdqVuBCM4plz0aVNeb2468d4UNN1Vdc73fVWnhtNFSkmdUhTFHOzBLmzCCsyL7g94iQe4gv9TSh9rAaeUWj5Yg9P4hFTz+YRT6BsXvwXxTBzDtwz4Lg7GLPRiGuZjOQZwGNcz+684ihkTEoA+DAXICC5gzXijyfw34Qy+B8YgFtcSgC14F47P0F+XuAnWdrwKrDfY2FJAjLwiv4YFkyVvwPySiVjUVEDEfCgjn9YG8p4MsxIxiOnNBBzLpr0dI8/Jh2ImXkb9yG8CYqt9iwU36Zi3IF8Y7dtiYX6sQlE5nA7jC50iz/rPR9/xqJsTB8cI1raZvKeJzYbgGkY3HAiHe50mz2xvhd2+LuWpBv+ZZCmKogeXsR6PsTul9K6Fy6V474I7oWZ3p0ee+ewM+9vwPiq9U0EefqvC5y2jB8SYF0Y7ycO3O/w+5wLmTQBgIR6F3xMNx2sN/1m5gCoEyzo98gxjaRWCLjyPFbm6xarFpFb7WKUv3s+78DAq26eIHLbG+yHsV07HjU5OewPeYGDthdlG873NU0C+LrDKozgaT0Xj2SarvW3kgXku8E6mNHob9ikTyO/Y0UHyfvxQbv3eXwKi82iQvVLmB+0mn6tMdhL+/dWeGczIFseXNpPPVF5ACTc1S8nCcLEycaxErG7TyCvy18ZKSjOHjZmIp/4uLe/Ppv01NvxhM4bjoiwcP3DWBLIlrA2fkcC41TjylgICZDqOxH5NGdBB5W/YEuWlMiu+B3AoE16F8Z885rUFNMzG8QYh4z3DOKFGjlEEybilKIpu5e/5ADZjpd9/z1/gPq7iYkppuA7uTzYyLigx048pAAAAAElFTkSuQmCC',
};

function hydrateCell(cell: Cell, iconsMap: Map<string, Icon>, customActions: CustomAction[]): Cell {
  if (cell.content_type === CellContentType.SHORTCUT) {
    const iconId = cell.content_data.id;
    const foundIcon = iconsMap.get(iconId);

    const fallbackIcon: Icon = {
      ...DEFAULT_ICON,
      id: `${MISSING_ICON_KEY}-${iconId}`,
    };

    const hydratedIcon = hydrateIconCustomActions(foundIcon, customActions);

    return {
      ...cell,
      content_data: hydratedIcon ?? fallbackIcon,
    };
  }

  if (cell.content_type === CellContentType.FOLDER && cell.content_data) {
    return {
      ...cell,
      content_data: {
        ...cell.content_data,
        cells: cell.content_data.cells.map((nestedCell) =>
          hydrateCell(nestedCell, iconsMap, customActions),
        ),
      },
    };
  }

  return cell as Cell;
}

function hydrateDesktopConfiguration(
  strippedConfig: DesktopConfiguration,
  iconsMap: Map<string, Icon>,
  customActions: CustomAction[],
): DesktopConfiguration {
  return {
    ...strippedConfig,
    zones: strippedConfig?.zones.map((zone) => ({
      ...zone,
      cells: zone.cells.map((cell) => hydrateCell(cell, iconsMap, customActions)),
    })),
  };
}
