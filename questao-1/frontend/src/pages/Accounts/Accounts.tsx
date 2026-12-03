import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import Button from '../../components/Button/button';
import CardAccount from '../../components/CardAccount/CardAccount';
import AccountModal from '../../components/CreateAccountModal/CreateAccountModal';
import { Icons } from '../../components/Icons/Icons';
import { createAccount, getAccounts } from '../../services/account';
import styles from './styles.module.scss';

function Accounts() {
  const { data: accounts = [] } = useQuery({
    queryKey: ['accounts'],
    queryFn: getAccounts,
  });

  const queryClient = useQueryClient();
  const createMutation = useMutation({
    mutationFn: createAccount,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['accounts'] }),
  });

  const [isModalOpen, setIsModalOpen] = useState(false);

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
            onClick={() => setIsModalOpen(true)}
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
                // Apesar do nome, no componente esse callback só abre/fecha o menu.
                handleEditAccount={(id) => setSelectedId((prev) => (prev === id ? null : id))}
              />
            </div>
          ))}
        </div>
      </main>
      <Footer />
      {isModalOpen && (
        <AccountModal closeModal={() => setIsModalOpen(false)} createAccount={createMutation} />
      )}
    </>
  );
}

export default Accounts;
