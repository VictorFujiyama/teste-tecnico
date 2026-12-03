import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import Button from '../../components/Button/button';
import CardAccount from '../../components/CardAccount/CardAccount';
import { Icons } from '../../components/Icons/Icons';
import { getAccounts } from '../../services/account';
import styles from './styles.module.scss';

function Accounts() {
  const { data: accounts = [] } = useQuery({
    queryKey: ['accounts'],
    queryFn: getAccounts,
  });

  const [selectedId, setSelectedId] = useState<number | null>(null);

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
          />
        </section>

        <div className={styles.grid}>
          {accounts.map((account) => (
            <CardAccount
              key={account.id}
              id={account.id}
              name={account.name}
              description={account.description}
              selectedId={selectedId}
              // Apesar do nome, no componente esse callback só abre/fecha o menu.
              handleEditAccount={(id) => setSelectedId((prev) => (prev === id ? null : id))}
            />
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default Accounts;
