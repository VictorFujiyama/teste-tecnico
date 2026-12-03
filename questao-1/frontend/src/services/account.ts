export type Account = Required<IFormProps>;

// Temporário: as contas da imagem 1, até existir a API.
const accounts: Account[] = [
  { id: 1, name: 'Time UX', description: 'Descrição da conta.' },
  { id: 2, name: 'AdOps', description: 'Descrição da conta.' },
  { id: 3, name: 'TechOps', description: 'Descrição da conta.' },
  { id: 4, name: 'Time Dev', description: 'Descrição da conta.' },
];

export async function getAccounts(): Promise<Account[]> {
  return [...accounts];
}

export async function createAccount({ name, description }: IFormProps): Promise<Account> {
  const account = { id: Math.max(0, ...accounts.map((a) => a.id)) + 1, name, description };
  accounts.push(account);
  return account;
}

export async function deleteAccount(id: number): Promise<void> {
  const index = accounts.findIndex((a) => a.id === id);
  if (index !== -1) accounts.splice(index, 1);
}

export async function editAccount({ id, name, description }: IFormProps): Promise<Account> {
  const index = accounts.findIndex((a) => a.id === id);
  if (index === -1) throw new Error('Conta não encontrada.');

  const account = { id: accounts[index].id, name, description };
  accounts[index] = account;
  return account;
}
