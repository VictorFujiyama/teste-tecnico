import type { Db } from './client.ts';
import { accounts } from './schema.ts';

// As contas da imagem 1, para a tela abrir igual ao layout na primeira execução.
export function seedAccounts(db: Db) {
  db.insert(accounts)
    .values([
      { name: 'Time UX', description: 'Descrição da conta.' },
      { name: 'AdOps', description: 'Descrição da conta.' },
      { name: 'TechOps', description: 'Descrição da conta.' },
      { name: 'Time Dev', description: 'Descrição da conta.' },
    ])
    .run();
}
