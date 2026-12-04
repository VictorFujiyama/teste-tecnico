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

  router.put('/:id', (req, res) => {
    res.json(service.update(req.params.id, req.body));
  });

  router.delete('/:id', (req, res) => {
    service.remove(req.params.id);
    res.status(204).end();
  });

  return router;
}
