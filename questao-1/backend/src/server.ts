import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import { openDatabase } from './db/client.ts';
import { seedAccounts } from './db/seed.ts';

// As contas iniciais só entram quando o arquivo do banco é criado.
const dbFile = path.join(import.meta.dirname, '../data/app.db');
const isNewDatabase = !existsSync(dbFile);
mkdirSync(path.dirname(dbFile), { recursive: true });
const db = openDatabase(dbFile);
if (isNewDatabase) seedAccounts(db);

const app = express();

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

const port = Number(process.env.PORT) || 3333;

app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`API em http://127.0.0.1:${port}`);
});
