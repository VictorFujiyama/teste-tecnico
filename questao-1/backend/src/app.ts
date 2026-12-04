import express, { type ErrorRequestHandler } from 'express';
import type { Db } from './db/client.ts';
import { createAccountRepository } from './accounts/repository.ts';
import { accountRoutes } from './accounts/routes.ts';
import { createAccountService } from './accounts/service.ts';
import { HttpError } from './errors.ts';

// Erros esperados respondem com o próprio status e mensagem; o resto vira 500 sem detalhe interno.
const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ message: error.message });
    return;
  }
  // express.json() marca JSON inválido ou corpo grande demais com status 4xx.
  if (error.status >= 400 && error.status < 500) {
    res.status(error.status).json({ message: 'Requisição inválida.' });
    return;
  }
  console.error(error);
  res.status(500).json({ message: 'Erro interno no servidor.' });
};

export function createApp(db: Db) {
  const app = express();
  // Não revela no header de resposta que a API usa Express.
  app.disable('x-powered-by');
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const accountService = createAccountService(createAccountRepository(db));
  app.use('/api/accounts', accountRoutes(accountService));

  // Rota inexistente também responde em JSON, no mesmo formato dos outros erros.
  app.use((_req, _res, next) => {
    next(new HttpError(404, 'Rota não encontrada.'));
  });

  app.use(handleError);

  return app;
}
