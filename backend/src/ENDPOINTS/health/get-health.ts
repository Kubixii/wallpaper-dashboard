import { HealthResponse } from '@shared/endpoints/health.model';
import { defineEndpoint } from '../../utils/define-endpoint';

defineEndpoint<{}, HealthResponse>({
  method: 'GET',
  path: '/health',
  callback: async (req, res) => {
    res.status(200).json({ status: 'ok' });
  },
});
