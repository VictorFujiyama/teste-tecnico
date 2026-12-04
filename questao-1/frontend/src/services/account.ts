export type Account = Required<IFormProps>;

const TIMEOUT_MS = 10_000;

// Chama a API; qualquer falha vira um Error com mensagem pronta para mostrar na tela.
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`/api/accounts${path}`, {
      ...init,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      // Em dev, com a API parada, quem responde é o proxy do Vite (502 sem corpo).
      if (response.status >= 502 && response.status <= 504) {
        throw new Error('Não foi possível conectar ao servidor.');
      }
      const body = await response.json().catch(() => null);
      throw new Error(body?.message ?? 'Não foi possível concluir a operação.');
    }

    return response.status === 204 ? (undefined as T) : await response.json();
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new Error('O servidor demorou para responder. Tente novamente.');
    }
    if (error instanceof TypeError) {
      throw new Error('Não foi possível conectar ao servidor.');
    }
    throw error;
  }
}

function jsonBody(data: unknown): RequestInit {
  return { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) };
}

export function getAccounts(): Promise<Account[]> {
  return request('');
}

export function createAccount({ name, description }: IFormProps): Promise<Account> {
  return request('', { method: 'POST', ...jsonBody({ name, description }) });
}

export function editAccount({ id, name, description }: IFormProps): Promise<Account> {
  return request(`/${id}`, { method: 'PUT', ...jsonBody({ name, description }) });
}

export function deleteAccount(id: number): Promise<void> {
  return request(`/${id}`, { method: 'DELETE' });
}
