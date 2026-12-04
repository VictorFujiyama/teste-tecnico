import { Router } from 'express';
import type { AccountService } from './service.ts';

export function accountRoutes(service: AccountService) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(service.list());
  });

  return router;
}
