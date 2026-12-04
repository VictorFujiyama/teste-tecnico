import { HttpError } from '../errors.ts';
import type { AccountInput, AccountRepository } from './repository.ts';

const NAME_MAX_LENGTH = 20;
const DESCRIPTION_MAX_LENGTH = 40;

// O corpo vem do cliente: confere tipo e tamanho antes de gravar.
function parseAccountInput(body: unknown): AccountInput {
  const { name = '', description = '' } = (body ?? {}) as Record<string, unknown>;

  if (typeof name !== 'string' || typeof description !== 'string') {
    throw new HttpError(400, 'Nome e descrição devem ser texto.');
  }

  const data = { name: name.trim(), description: description.trim() };

  if (!data.name) {
    throw new HttpError(400, 'Informe o nome da conta.');
  }
  if (data.name.length > NAME_MAX_LENGTH) {
    throw new HttpError(400, `O nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres.`);
  }
  if (data.description.length > DESCRIPTION_MAX_LENGTH) {
    throw new HttpError(
      400,
      `A descrição deve ter no máximo ${DESCRIPTION_MAX_LENGTH} caracteres.`
    );
  }

  return data;
}

export function createAccountService(repository: AccountRepository) {
  return {
    list() {
      return repository.list();
    },

    create(body: unknown) {
      const data = parseAccountInput(body);

      if (repository.findByName(data.name)) {
        throw new HttpError(409, 'Já existe uma conta com esse nome.');
      }

      return repository.create(data);
    },
  };
}

export type AccountService = ReturnType<typeof createAccountService>;
