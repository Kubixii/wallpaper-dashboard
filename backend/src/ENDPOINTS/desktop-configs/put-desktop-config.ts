import {
  Cell,
  CellContentType,
  CellPosition,
  DesktopConfiguration,
  DragOffset,
  ZoneConfiguration,
} from '@shared/desktop.model';
import {
  DesktopConfigQueryParams,
  DesktopConfigResponse,
} from '@shared/endpoints/desktop-config.model';

import { DESKTOP_CONFIG_PATH } from '../../models/consts';
import { defineEndpoint } from '../../utils/define-endpoint';
import { getGridDb } from '../../config/database';
import { z } from 'zod';

const cellPosition = z.object({
  col: z.number().min(0),
  row: z.number().min(0),
});

const dragOffset = z.object({
  x: z.number(),
  y: z.number(),
});

// 1. Definicja schematu pojedynczej komórki
const cellSchema = z.object({
  cell_id: z.string().regex(/^\d+-\d+$/),
  position: cellPosition,
  dragOffset: dragOffset,
  content_type: z.enum(['shortcut', 'folder']).nullable(),
  content_data: z.any().nullable(), // Możesz tu dać dokładniejszy schemat obiektu shortcut, jeśli chcesz
});

// 2. Definicja schematu strefy
const zoneSchema = z.object({
  zone_id: z.uuid(),
  x: z.number().min(0),
  y: z.number().min(0),
  zoneWidth: z.number().positive(),
  zoneHeight: z.number().positive(),
  cellWidth: z.number().positive(),
  cellHeight: z.number().positive(),
  cellsCount: z.number().positive(),
  cellGap: z.number().positive(),
  maxColumns: z.number().positive(),
  maxRows: z.number().positive(),
  cells: z.array(cellSchema),
});

// 3. Główny schemat konfiguracji pulpitu
const desktopConfigSchema = z.object({
  layout_id: z.string().regex(/^\d+[xX]\d+$/),
  totalWidth: z.number().positive(),
  totalHeight: z.number().positive(),
  zones: z.array(zoneSchema),
});

defineEndpoint<DesktopConfigQueryParams, DesktopConfigResponse, DesktopConfiguration>({
  method: 'PUT',
  path: '/desktop-configs/:desktopId',
  callback: async (req, res) => {
    const desktopId = req.params.desktopId;
    const { body } = req;

    try {
      const db = getGridDb(desktopId);

      if (!db.data) {
        const err = new Error('ENOENT: no such file or directory');
        err.code = 'ENOENT';
        throw err;
      }

      const validationResult = desktopConfigSchema.safeParse(req.body);

      if (!validationResult.success) {
        const formattedErrors = validationResult.error.flatten();
        console.log(JSON.stringify(validationResult.error.issues, null, 2));
        return res
          .status(400)
          .json({ msg: 'Layout has improper structure', data: formattedErrors });
      }

      const mappedBody = cleanDesktopPayload(body);

      db.data = mappedBody;
      await db.write();

      return res.status(200).json({ msg: 'Layout config has been updated', data: mappedBody });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ msg: 'Layout config not found' });
      }

      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});

function sanitizeCell(cell: Cell): StrippedCell {
  if (cell.content_type === CellContentType.SHORTCUT && cell.content_data) {
    return {
      ...cell,
      content_data: { id: cell.content_data.id },
    };
  }

  if (cell.content_type === CellContentType.FOLDER && cell.content_data) {
    return {
      ...cell,
      content_data: {
        ...cell.content_data,
        cells: cell.content_data.cells.map(sanitizeCell),
      },
    };
  }

  return cell;
}

function cleanDesktopPayload(config: DesktopConfiguration): StrippedDesktopConfiguration {
  return {
    ...config,
    zones: config.zones.map((zone) => ({
      ...zone,
      cells: zone.cells.map(sanitizeCell),
    })),
  };
}
