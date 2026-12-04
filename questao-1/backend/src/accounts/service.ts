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
  // O id vem da URL como texto: só aceita inteiro positivo de uma conta que existe.
  function findAccountId(idParam: string): number {
    const id = Number(idParam);
    if (!/^[1-9]\d*$/.test(idParam) || !repository.findById(id)) {
      throw new HttpError(404, 'Conta não encontrada.');
    }
    return id;
  }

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

    update(idParam: string, body: unknown) {
      const id = findAccountId(idParam);
      const data = parseAccountInput(body);

      // O próprio nome pode continuar igual (ou só mudar maiúsculas); o de outra conta, não.
      const sameName = repository.findByName(data.name);
      if (sameName && sameName.id !== id) {
        throw new HttpError(409, 'Já existe uma conta com esse nome.');
      }

      return repository.update(id, data);
    },

    remove(idParam: string) {
      repository.remove(findAccountId(idParam));
    },
  };
}

export type AccountService = ReturnType<typeof createAccountService>;
