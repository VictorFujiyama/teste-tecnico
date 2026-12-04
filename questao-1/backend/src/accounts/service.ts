import type { AccountRepository } from './repository.ts';

export function createAccountService(repository: AccountRepository) {
  return {
    list() {
      return repository.list();
    },
  };
}

export type AccountService = ReturnType<typeof createAccountService>;
