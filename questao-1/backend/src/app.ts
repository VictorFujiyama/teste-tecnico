import express from 'express';
import type { Db } from './db/client.ts';
import { createAccountRepository } from './accounts/repository.ts';
import { accountRoutes } from './accounts/routes.ts';
import { createAccountService } from './accounts/service.ts';

export function createApp(db: Db) {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const accountService = createAccountService(createAccountRepository(db));
  app.use('/api/accounts', accountRoutes(accountService));

  return app;
}
