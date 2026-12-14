import { CustomActionType } from '@shared/custom-action.model';
import z from 'zod';

const keys = Object.values(CustomActionType);

export const customActionSchema = z.object({
  label: z.string(),
  type: z.enum(keys),
  command: z.string(),
  args: z.string(),
  iconId: z.string().nullable(),
});
