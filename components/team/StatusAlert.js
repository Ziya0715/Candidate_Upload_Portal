'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import ui from '@/components/ui.module.scss';
import { formatDueDate, formatDueTime, nowInKolkata, todayInKolkata } from '@/lib/taskRules';
import { teamFetch } from './client';
import SuccessPopup from './SuccessPopup';
import styles from './team.module.scss';

const SNOOZE_KEY = 'taizo-alert-snooze';
const HALF_HOUR = 30 * 60 * 1000;

function dueText(item) {
  const date = item.dueDate ? formatDueDate(item.dueDate) : '';
  const time = item.dueTime ? formatDueTime(item.dueTime) : '';
  return [date, time].filter(Boolean).join(', ') || 'No due time';
}

function openDate(value) {
  const text = String(value || '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && text >= todayInKolkata() ? text : '';
}

function openTime(date, time) {
  const clock = String(time || '').slice(0, 5);
  if (!/^\d{2}:\d{2}$/.test(clock)) return '';
  if (date === todayInKolkata() && clock <= nowInKolkata()) return '';
  return clock;
}

function dueValue(date, time) {
  const day = String(date || '').slice(0, 10);
  const clock = String(time || '').slice(0, 5);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^\d{2}:\d{2}$/.test(clock)) return '';
  return `${day}T${clock}`;
}

function applyDue(current, value) {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(String(value || ''));
  const dueDate = match ? match[1] : '';
  const dueTime = match ? match[2] : '';
  const startDate = dueDate && current.startDate && dueDate < current.startDate ? dueDate : current.startDate;
  return { ...current, dueDate, dueTime, startDate };
}

function snoozeLeft() {
  try {
    const until = Number(sessionStorage.getItem(SNOOZE_KEY) || 0);
    return Math.max(0, until - Date.now());
  } catch {
    return 0;
  }
}

export default function StatusAlert({ actor }) {
  const [alerts, setAlerts] = useState([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [schedule, setSchedule] = useState(null);
  const timer = useRef(null);

  function loadAlerts() {
    return teamFetch('/api/team/alerts').then((data) => {
      const items = data.alerts || [];
      setAlerts(items);
      setOpen(items.length > 0);
      return items;
    });
  }

  function showAlerts() {
    try {
      sessionStorage.removeItem(SNOOZE_KEY);
    } catch {
      /* storage can be blocked */
    }
    return loadAlerts().catch(() => {});
  }

  useEffect(() => {
    const wait = snoozeLeft();
    if (wait > 0) timer.current = setTimeout(showAlerts, wait);
    else showAlerts();
    return () => clearTimeout(timer.current);
  }, []);

  function close() {
    try {
      sessionStorage.removeItem(SNOOZE_KEY);
    } catch {
      /* storage can be blocked */
    }
    setOpen(false);
    setSchedule(null);
    clearTimeout(timer.current);
    timer.current = setTimeout(showAlerts, 10000);
  }

  function remindLater() {
    const until = Date.now() + HALF_HOUR;
    try {
      sessionStorage.setItem(SNOOZE_KEY, String(until));
    } catch {
      /* storage can be blocked */
    }
    setOpen(false);
    setSchedule(null);
    clearTimeout(timer.current);
    timer.current = setTimeout(showAlerts, HALF_HOUR);
  }

  async function complete(item) {
    setBusy(true);
    setError('');
    try {
      await teamFetch(`/api/team/tasks/${item.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'completed' }) });
      setNotice('Task updated.');
      await loadAlerts();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  }

  function openSchedule(item) {
    const dueDate = openDate(item.dueDate);
    setError('');
    setSchedule({
      id: item.id,
      title: item.title || '',
      startDate: openDate(item.startDate),
      dueDate,
      dueTime: openTime(dueDate, item.dueTime),
      reason: '',
    });
  }

  async function submitSchedule(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await teamFetch(`/api/team/tasks/${schedule.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          reschedule: true,
          startDate: schedule.startDate,
          dueDate: schedule.dueDate,
          dueTime: schedule.dueTime,
          rescheduleReason: schedule.reason,
        }),
      });
      setSchedule(null);
      setNotice('Task updated.');
      await loadAlerts();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  }

  const board = actor.role === 'team_member' ? '/team/tasks?mine=1' : '/team/tasks';

  return (
    <>
      {open ? (
        <div className={styles.modal} role="presentation">
          <div className={`${styles.dialog} ${styles.detailDialog}`} role="dialog" aria-modal="true" aria-labelledby="attention-title">
            <div className={styles.dialogHead}>
              <h2 id="attention-title">Update these tasks</h2>
            </div>
            <div className={styles.dialogScroll}>
              <p className={styles.dialogMeta}>These tasks are pending, or due within 2 hours, and the status has not been updated.</p>
              {error && !schedule ? <p className={styles.alertError}>{error}</p> : null}
              <ul className={styles.alertList}>
                {alerts.map((item) => {
                  const canAct = item.access !== 'view' && item.access !== 'none';
                  return (
                    <li key={item.id}>
                      <strong>{item.title}</strong>
                      <span>
                        {item.kind === 'pending' ? 'Pending' : 'Due soon'}
                        {actor.role === 'team_member' ? '' : ` · ${item.assigneeName}`}
                        {actor.role === 'super_admin' && item.teamName ? ` · ${item.teamName}` : ''}
                        {` · ${dueText(item)}`}
                      </span>
                      {canAct ? (
                        <div className={styles.alertActions}>
                          <button className={ui.primary} type="button" disabled={busy} onClick={() => complete(item)}>Completed</button>
                          <button className={ui.ghost} type="button" disabled={busy} onClick={() => openSchedule(item)}>Reschedule</button>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              <div className={styles.row}>
                <Link className={ui.primary} href={board} onClick={close}>Open Work Flow</Link>
                <button className={ui.ghost} type="button" onClick={remindLater}>Remind me later</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      {schedule ? (
        <div className={`${styles.modal} ${styles.modalRaise}`} role="presentation" onClick={() => setSchedule(null)}>
          <form className={styles.dialog} onSubmit={submitSchedule} onClick={(event) => event.stopPropagation()}>
            <h2>Reschedule</h2>
            <p className={styles.muted}>{schedule.title}</p>
            {error ? <p className={styles.alertError}>{error}</p> : null}
            <div className={styles.form}>
              <label className={styles.field}>Start
                <input className={styles.control} type="date" min={todayInKolkata()} value={schedule.startDate} onChange={(event) => setSchedule({ ...schedule, startDate: event.target.value })} />
              </label>
              <label className={`${styles.field} ${styles.dueField}`}>Due
                <input className={styles.control} type="datetime-local" min={`${todayInKolkata()}T00:00`} value={dueValue(schedule.dueDate, schedule.dueTime)} onChange={(event) => setSchedule(applyDue(schedule, event.target.value))} required />
              </label>
              <label className={`${styles.field} ${styles.wide}`}>Why reschedule
                <textarea className={styles.control} value={schedule.reason} onChange={(event) => setSchedule({ ...schedule, reason: event.target.value })} required />
              </label>
            </div>
            <div className={styles.row}>
              <button className={ui.primary} type="submit" disabled={busy}>{busy ? 'Saving...' : 'Reschedule'}</button>
              <button className={ui.ghost} type="button" onClick={() => { setSchedule(null); setError(''); }}>Cancel</button>
            </div>
          </form>
        </div>
      ) : null}
      <SuccessPopup message={notice} onClose={() => setNotice('')} />
    </>
  );
}
