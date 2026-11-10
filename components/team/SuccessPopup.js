'use client';

import { useEffect, useRef } from 'react';
import styles from './team.module.scss';

export default function SuccessPopup({ message, onClose }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => closeRef.current(), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  return (
    <div className={`${styles.modal} ${styles.modalTop}`} role="presentation" onClick={onClose}>
      <div
        className={`${styles.dialog} ${styles.successDialog}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="success-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className={styles.close} type="button" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </button>
        <span className={styles.successTick} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="34" height="34">
            <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h2 id="success-title">Saved</h2>
        <p className={styles.dialogMeta}>{message}</p>
      </div>
    </div>
  );
}
