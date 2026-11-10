'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import ui from '@/components/ui.module.scss';
import { ROLE_LABELS, teamFetch } from './client';
import StatusAlert from './StatusAlert';
import styles from './team.module.scss';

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

function Nav({ actor, open, onToggle }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const router = useRouter();
  const mine = search.get('mine') === '1';
  const links = [
    { href: '/team', label: 'Dashboard', exact: true },
    { href: '/team/tasks?mine=1', label: 'My Tasks', path: '/team/tasks', mine: true, roles: ['team_member'] },
    { href: '/team/tasks', label: actor.role === 'super_admin' ? 'Work Flow' : 'Team Tasks', path: '/team/tasks', roles: ['super_admin', 'team_leader'] },
    { href: '/daily-diary', label: 'Notes' },
    { href: '/team/users', label: 'Users', roles: ['super_admin'] },
    // { href: '/team/reports', label: 'Reports', roles: ['super_admin', 'team_leader'] },
    { href: '/team/activity', label: 'Activity Logs' },
    { href: '/team/settings', label: 'Settings' },
  ].filter((link) => !link.roles || link.roles.includes(actor.role));

  async function logout() {
    await teamFetch('/api/team/auth/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  }

  return (
    <aside className={styles.nav}>
      <div className={styles.navBar}>
        {open ? <img className={styles.logo} src="/taizo-logo.png" alt="Taizo.in" /> : null}
        <button className={styles.navToggle} type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={onToggle}>
          <MenuIcon open={open} />
        </button>
      </div>
      {open ? (
        <>
          <nav className={styles.links}>
            {links.map((link) => {
              const path = link.path || link.href;
              const active = link.exact
                ? pathname === path
                : pathname === path && (link.mine ? mine : link.path ? !mine : true);
              return (
                <Link key={link.href} href={link.href} className={active ? styles.active : styles.link}>
                  {link.label}
                </Link>
              );
            })}
            {actor.uploadDesk ? <Link href="/dashboard" className={styles.link}>Upload desk</Link> : null}
          </nav>
          <div className={styles.foot}>
            <strong>{actor.name}</strong>
            <span className={styles.muted}>{ROLE_LABELS[actor.role]}</span>
            <button className={ui.ghost} type="button" onClick={logout}>Log out</button>
          </div>
        </>
      ) : null}
    </aside>
  );
}

export default function TeamShell({ actor, children }) {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (localStorage.getItem(NAV_KEY) === 'closed') setOpen(false);
  }, []);

  function toggleNav() {
    setOpen((value) => {
      const next = !value;
      localStorage.setItem(NAV_KEY, next ? 'open' : 'closed');
      return next;
    });
  }

  return (
    <div className={open ? styles.shell : `${styles.shell} ${styles.shellClosed}`}>
      <Suspense fallback={null}>
        <Nav actor={actor} open={open} onToggle={toggleNav} />
      </Suspense>
      <div className={styles.main}>{children}</div>
      <StatusAlert actor={actor} />
    </div>
  );
}
