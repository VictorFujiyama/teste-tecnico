import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import Button from '../../components/Button/button';
import CardAccount from '../../components/CardAccount/CardAccount';
import AccountModal from '../../components/CreateAccountModal/CreateAccountModal';
import ModalDelete from '../../components/ModalDelete/ModalDelete';
import { Icons } from '../../components/Icons/Icons';
import {
  type Account,
  createAccount,
  deleteAccount,
  editAccount,
  getAccounts,
} from '../../services/account';
import { callToastify } from '../../utils/toastify';
import styles from './styles.module.scss';

// Um modal aberto por vez; editar e excluir sempre sabem qual conta.
type ModalState =
  | { type: 'create' }
  | { type: 'edit'; account: Account }
  | { type: 'delete'; account: Account }
  | null;

function Accounts() {
  const { data: accounts = [] } = useQuery({
    queryKey: ['accounts'],
    queryFn: getAccounts,
  });

  const [modal, setModal] = useState<ModalState>(null);

  const queryClient = useQueryClient();
  // Busca a lista de novo também no erro: um 404 ou 409 pode indicar que a tela está desatualizada.
  const refreshAccounts = () => queryClient.invalidateQueries({ queryKey: ['accounts'] });
  // Como no FormRepository: o modal só fecha quando a API confirma; erros viram toast no main.tsx.
  const onSaved = (message: string) => {
    callToastify({ message, status: 'success' });
    setModal(null);
  };
  const createMutation = useMutation({
    mutationFn: createAccount,
    onSuccess: () => onSaved('Conta criada com sucesso!'),
    onSettled: refreshAccounts,
  });
  const editMutation = useMutation({
    mutationFn: editAccount,
    onSuccess: () => onSaved('Conta editada com sucesso!'),
    onSettled: refreshAccounts,
  });
  const deleteMutation = useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => onSaved('Conta excluída com sucesso!'),
    onSettled: refreshAccounts,
  });

  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    if (selectedId === null) return;

    // Fecha o menu ⋮ ao clicar fora do card que está com ele aberto.
    const close = (event: MouseEvent) => {
      const openCard = document.querySelector(`[data-account-id="${selectedId}"]`);
      if (!openCard?.contains(event.target as Node)) setSelectedId(null);
    };

    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [selectedId]);

  return (
    <>
      <Header />
      <main className={styles.page}>
        <section className={styles.titleBar}>
          <div>
            <h1>Contas</h1>
            <p>Selecione uma conta para começar.</p>
          </div>
          <Button
            mode="tertiary"
            icon={Icons.icPlus}
            text="Adicionar conta"
            style={{ fontSize: 18 }}
            onClick={() => setModal({ type: 'create' })}
          />
        </section>

        <div className={styles.grid}>
          {accounts.map((account) => (
            <div key={account.id} data-account-id={account.id}>
              <CardAccount
                id={account.id}
                name={account.name}
                description={account.description}
                selectedId={selectedId}
                editModal={() => setModal({ type: 'edit', account })}
                // Apesar do nome, no componente esse callback só abre/fecha o menu.
                handleEditAccount={(id) => setSelectedId((prev) => (prev === id ? null : id))}
                handleDeleteAccount={() => setModal({ type: 'delete', account })}
              />
            </div>
          ))}
        </div>
      </main>
      <Footer />

      {modal?.type === 'create' && (
        <AccountModal closeModal={() => setModal(null)} createAccount={createMutation} />
      )}
      {modal?.type === 'edit' && (
        <AccountModal
          closeModal={() => setModal(null)}
          createAccount={createMutation}
          editAccount={editMutation}
          editedAccount={modal.account}
        />
      )}
      {modal?.type === 'delete' && (
        <ModalDelete
          headerName="Excluir conta permanentemente"
          selectedName={modal.account.name}
          closeConfirmModal={() => setModal(null)}
          handleDelete={() => {
            // Ignora o segundo clique enquanto a exclusão ainda está em andamento.
            if (!deleteMutation.isPending) deleteMutation.mutate(modal.account.id);
          }}
        />
      )}
    </>
  );
}

export default Accounts;
