import React from 'react';

import styles from './styles.module.scss';

// Calculado uma vez, fora do componente: o render fica puro.
const currentYear = new Date().getFullYear();

const Footer: React.FC = () => {
  return (
    <footer className={styles.container}>
        <p>© 1996-{currentYear} UOL - O melhor conteúdo - Todos os direitos reservados.</p>
        </footer>
  );
}

export default Footer;