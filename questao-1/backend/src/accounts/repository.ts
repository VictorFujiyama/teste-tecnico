import { asc } from 'drizzle-orm';
import type { Db } from '../db/client.ts';
import { accounts } from '../db/schema.ts';

export type Account = typeof accounts.$inferSelect;

export function createAccountRepository(db: Db) {
  return {
    list(): Account[] {
      return db.select().from(accounts).orderBy(asc(accounts.id)).all();
    },
  };
}

export type AccountRepository = ReturnType<typeof createAccountRepository>;
