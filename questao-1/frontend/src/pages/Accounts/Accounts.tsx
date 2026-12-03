import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import Button from '../../components/Button/button';
import { Icons } from '../../components/Icons/Icons';
import styles from './styles.module.scss';

function Accounts() {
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
      </main>
      <Footer />
    </>
  );
}

export default Accounts;
