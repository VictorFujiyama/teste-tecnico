import { Router } from 'express';
import type { AccountService } from './service.ts';

export function accountRoutes(service: AccountService) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(service.list());
  });

  router.post('/', (req, res) => {
    res.status(201).json(service.create(req.body));
  });

  return router;
}
