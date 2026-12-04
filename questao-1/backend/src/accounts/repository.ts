import { asc, sql } from 'drizzle-orm';
import type { Db } from '../db/client.ts';
import { accounts } from '../db/schema.ts';

export type Account = typeof accounts.$inferSelect;
export type AccountInput = Omit<Account, 'id'>;

export function createAccountRepository(db: Db) {
  return {
    list(): Account[] {
      return db.select().from(accounts).orderBy(asc(accounts.id)).all();
    },

    // Mesma regra do índice único: "AdOps" e "adops" são o mesmo nome.
    findByName(name: string): Account | undefined {
      return db
        .select()
        .from(accounts)
        .where(sql`${accounts.name} = ${name} COLLATE NOCASE`)
        .get();
    },

    create(data: AccountInput): Account {
      return db.insert(accounts).values(data).returning().get();
    },
  };
}

export type AccountRepository = ReturnType<typeof createAccountRepository>;
