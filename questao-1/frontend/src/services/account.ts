export type Account = Required<IFormProps>;

// Temporário: as contas da imagem 1, até existir a API.
const accounts: Account[] = [
  { id: 1, name: 'Time UX', description: 'Descrição da conta.' },
  { id: 2, name: 'AdOps', description: 'Descrição da conta.' },
  { id: 3, name: 'TechOps', description: 'Descrição da conta.' },
  { id: 4, name: 'Time Dev', description: 'Descrição da conta.' },
];

export async function getAccounts(): Promise<Account[]> {
  return accounts;
}
