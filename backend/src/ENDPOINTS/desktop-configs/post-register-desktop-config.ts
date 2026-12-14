import { Cell, DesktopConfiguration, ZoneConfiguration } from '@shared/desktop.model';
import {
  RegisterDesktopConfigRequest,
  RegisterDesktopConfigResponse,
  RegisterDesktopConfigZone,
} from '@shared/endpoints/desktop-config.model';
import { createNewFile, getGridDb } from '../../config/database';

import { GenerateGridConfig } from '@shared/desktop.model';
import { defineEndpoint } from '../../utils/define-endpoint';
import { generateUUID } from '../../utils/generate-uuid';

defineEndpoint<void, RegisterDesktopConfigResponse, RegisterDesktopConfigRequest>({
  method: 'POST',
  path: '/desktop-configs',
  callback: async (req, res) => {
    const { availableHeight, availableWidth, zones } = req.body;

    const filename = `${availableWidth}x${availableHeight}`;

    try {
      const contents = getGridDb(filename).data;
      if (!contents) {
        const err = new Error('ENOENT: no such file or directory');
        err.code = 'ENOENT';
        throw err;
      }

      return res.status(409).json({
        msg: 'Layout config already exists',
      });
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        try {
          const config = generateDefaultConfig(req.body);
          const db = await createNewFile(filename);

          db.data = config;
          await db.write();

          return res.status(200).json({ msg: 'Layout config has been created', data: config });
        } catch (err: any) {
          console.log(err);
          return res.status(500).json({ msg: 'Layout config could not be created' });
        }
      }
      console.log(err);
      return res.status(500).json({ msg: 'Server error' });
    }
  },
});

const generateDefaultConfig = ({
  availableHeight,
  availableWidth,
  zones,
}: RegisterDesktopConfigRequest): DesktopConfiguration => {
  const TASKBAR_HEIGHT_ADJUSTMENT = 50;
  const TOP_PADDING = 16;

  let totalHeight = Math.max(0, availableHeight - TOP_PADDING - TASKBAR_HEIGHT_ADJUSTMENT);
  return {
    layout_id: `${availableWidth}x${availableHeight}`,
    totalWidth: availableWidth,
    totalHeight,
    actualHeight: availableHeight,
    zones: generateDefaultZonesConfig({ availableWidth, availableHeight: totalHeight, zones }),
  };
};

const generateDefaultZonesConfig = ({
  availableHeight,
  availableWidth,
  zones,
}: RegisterDesktopConfigRequest): ZoneConfiguration[] => {
  let currentPositionX = 0;
  // Z racji układu poziomego stref, ich startowy punkt Y względem kontenera to zawsze 0
  const START_Y = 0;

  return zones.map(({ zoneWidth, scale, baseWidth, baseHeight, gap }) => {
    const zoneStartX = currentPositionX;
    currentPositionX += zoneWidth;

    return generateDefaultZoneConfig(
      {
        zoneWidth,
        zoneHeight: availableHeight,
        scale,
        cellWidth: baseWidth,
        cellHeight: baseHeight,
        gap,
      },
      zoneStartX,
      START_Y, // Przekazanie parametru Y do generatora strefy
    );
  });
};

const generateDefaultZoneConfig = (
  {
    zoneWidth,
    zoneHeight,
    scale = 1,
    cellWidth = 64,
    cellHeight = 64,
    gap = 16,
  }: GenerateGridConfig,
  zoneStartX: number,
  zoneStartY: number,
): ZoneConfiguration => {
  const targetCellWidth = cellWidth * scale;
  const targetCellHeight = cellHeight * scale;

  let calculatedColumns = Math.floor((zoneWidth + gap) / (targetCellWidth + gap));
  if (calculatedColumns < 1) calculatedColumns = 1;

  let calculatedRows = Math.floor((zoneHeight + gap) / (targetCellHeight + gap));
  if (calculatedRows < 1) calculatedRows = 1;

  const grid: Cell[] = [];

  // Zmiana nazw zmiennych w pętlach dla jasności (col / row zamiast x / y)
  for (let row = 0; row < calculatedRows; row++) {
    for (let col = 0; col < calculatedColumns; col++) {
      grid.push({
        cell_id: `${col}-${row}`,
        position: { col, row }, // Dostosowanie do nowego interfejsu CellPosition
        dragOffset: { x: 0, y: 0 }, // BEZWZGLĘDNA INICJALIZACJA stanu przesunięcia
        content_type: null,
        content_data: null,
      });
    }
  }

  return {
    zone_id: generateUUID(),
    x: zoneStartX,
    y: zoneStartY, // Wstrzyknięcie pozycji Y
    zoneWidth,
    zoneHeight,
    cellWidth: targetCellWidth,
    cellHeight: targetCellHeight,
    cellsCount: grid.length,
    cellGap: gap,
    maxColumns: calculatedColumns, // Zapisanie maxColumns dla optymalizacji algorytmu na froncie
    maxRows: calculatedRows, // Zapisanie maxRows
    cells: grid,
  };
};
