import React from 'react';
import { Icons } from '../Icons/Icons';

import styles from './styles.module.scss';
import logo from '/logo-adTags.png';
import { Link, NavLink } from 'react-router-dom';

const Header: React.FC = () => {
  return (
    <header className={styles.container}>
      <div className={styles.content}>
        <Link to="/">
        <img src={logo} alt="logomarca UOL adTags" />
        </Link>


      <ul>
        <li><NavLink to="/">Home</NavLink></li>
        <li><NavLink to="/contas">Contas</NavLink></li>
        <li><NavLink to="/templates">Templates</NavLink></li>
      </ul>
      </div>


      <div className={styles.signOut}>{Icons['IcLogout']} <p>Sair</p></div>

    </header>
  );
}

export default Header;