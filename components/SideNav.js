'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import ui from './ui.module.scss';
import styles from './SideNav.module.scss';

const LINKS = [
  { href: '/team', label: 'Work Flow' },
  { href: '/dashboard', label: 'Upload desk' },
];

const NAV_KEY = 'taizo-nav';

function MenuIcon({ open }) {
  return open ? (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M5 7h14M5 12h14M5 17h14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export default function SideNav({ username, signingOut, onLogout }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (localStorage.getItem(NAV_KEY) === 'closed') setOpen(false);
  }, []);

  function toggle() {
    setOpen((value) => {
      const next = !value;
      localStorage.setItem(NAV_KEY, next ? 'open' : 'closed');
      return next;
    });
  }

  return (
    <aside className={open ? styles.nav : `${styles.nav} ${styles.navClosed}`}>
      <div className={styles.navBar}>
        {open ? <img className={styles.logo} src="/taizo-logo.png" alt="Taizo.in" /> : null}
        <button className={styles.navToggle} type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={toggle}>
          <MenuIcon open={open} />
        </button>
      </div>
      {open ? (
        <>
          <nav className={styles.links} aria-label="Main">
            {LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={active ? styles.active : styles.link}
                  aria-current={active ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className={styles.foot}>
            <span>{username}</span>
            <button className={ui.ghost} type="button" onClick={onLogout} disabled={signingOut}>
              {signingOut ? 'Signing out...' : 'Log out'}
            </button>
          </div>
        </>
      ) : null}
    </aside>
  );
}
