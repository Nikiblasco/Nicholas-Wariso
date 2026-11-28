'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { AnimatePresence, m } from 'motion/react';
import { BUDGETS, PROJECT_TYPES, TIMELINES, validateContact, type ContactErrors, type ContactInput } from '@/lib/contact';
import { site } from '@/lib/site';
import { cn } from '@/lib/cn';

type Status = 'idle' | 'sending' | 'success' | 'error';

const empty: ContactInput = { name: '', email: '', company: '', projectType: '', budget: '', timeline: '', message: '', website: '', locale: 'en' };

const fieldBase =
  'peer w-full rounded-none border-0 border-b bg-transparent px-0 pb-3 pt-2 text-lg text-fg placeholder:text-faint transition-colors duration-300 focus:outline-none focus-visible:outline-none';

export function ContactForm() {
  const t = useTranslations('contact');
  const locale = useLocale();
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<ContactInput>({ ...empty, locale });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactInput, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState('');

  const id = (k: string) => `${uid}-${k}`;

  function set<K extends keyof ContactInput>(k: K, v: string) {
    const next = { ...values, [k]: v };
    setValues(next);
    // Re-validate a field live once it has been touched, so errors clear as you fix them
    if (touched[k]) setErrors(validateContact(next));
  }

  function blur(k: keyof ContactInput) {
    setTouched((s) => ({ ...s, [k]: true }));
    setErrors(validateContact(values));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validateContact(values);
    setErrors(errs);
    setTouched({ name: true, email: true, projectType: true, budget: true, timeline: true, message: true });
    if (Object.keys(errs).length) {
      // Focus the first invalid field
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus('sending');
    setServerError(null);
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setSentTo(site.email);
        setStatus('success');
        return;
      }
      if (json.errors) setErrors(json.errors);
      setServerError(res.status === 429 ? t('errors.rateLimited') : t('errors.server', { email: site.email }));
      setStatus('error');
    } catch {
      setServerError(t('errors.server', { email: site.email }));
      setStatus('error');
    }
  }

  const err = (k: keyof ContactInput) => (touched[k] && errors[k] ? t(`errors.${errors[k]}`) : null);
  const hasErrors = Object.keys(errors).length > 0 && Object.keys(touched).length > 5;

  function Field({ k, label, optional, children }: { k: keyof ContactInput; label: string; optional?: boolean; children: React.ReactNode }) {
    const e = err(k);
    return (
      <div className="group relative">
        <label htmlFor={id(k)} className="label-mono flex items-center gap-2 text-muted transition-colors group-focus-within:text-accent">
          {label}
          {optional && <span className="normal-case text-faint">({t('optional')})</span>}
        </label>
        <div className="relative">
          {children}
          <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out-expo group-focus-within:scale-x-100" />
        </div>
        <p id={`${id(k)}-err`} className={cn('mt-2 min-h-[1.25rem] text-sm text-danger transition-opacity', e ? 'opacity-100' : 'opacity-0')} aria-live="polite">
          {e}
        </p>
      </div>
    );
  }

  const inputProps = (k: keyof ContactInput) => ({
    id: id(k),
    name: k,
    value: values[k],
    onBlur: () => blur(k),
    'aria-invalid': !!err(k) || undefined,
    'aria-describedby': err(k) ? `${id(k)}-err` : undefined,
    className: cn(fieldBase, err(k) ? 'border-danger' : 'border-line-strong'),
  });

  const select = (k: 'projectType' | 'budget' | 'timeline', options: readonly string[], ns: string) => (
    <div className="relative">
      <select {...inputProps(k)} onChange={(e) => set(k, e.target.value)} className={cn(inputProps(k).className, 'appearance-none pr-8', !values[k] && 'text-faint')}>
        <option value="" disabled>
          {t('select')}
        </option>
        {options.map((o) => (
          <option key={o} value={o} className="bg-raised text-fg">
            {t(`${ns}.${o}`)}
          </option>
        ))}
      </select>
      <span aria-hidden="true" className="pointer-events-none absolute right-0 top-3 text-muted">
        ↓
      </span>
    </div>
  );

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {status === 'success' ? (
          <m.div
            key="success"
            role="status"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-h-[32rem] flex-col justify-center"
          >
            <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden="true">
              <m.circle cx="32" cy="32" r="30" fill="none" stroke="var(--accent)" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }} />
              <m.path d="M20 33 l8 8 l16 -18" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.7, ease: [0.16, 1, 0.3, 1] }} />
            </svg>
            <h2 className="mt-8 font-display text-display-md text-fg">{t('successTitle')}</h2>
            <p className="mt-4 max-w-[40ch] text-lead text-muted">{t('successBody', { email: sentTo })}</p>
            <button
              type="button"
              onClick={() => {
                setValues({ ...empty, locale });
                setTouched({});
                setErrors({});
                setStatus('idle');
              }}
              className="mt-10 self-start text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-accent"
            >
              {t('sendAnother')}
            </button>
          </m.div>
        ) : (
          <m.form
            key="form"
            ref={formRef}
            noValidate
            onSubmit={onSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4 }}
            className="grid gap-x-8 gap-y-6 sm:grid-cols-2"
          >
            {Field({ k: 'name', label: t('name'), children: <input {...inputProps('name')} type="text" autoComplete="name" required onChange={(e) => set('name', e.target.value)} /> })}
            {Field({ k: 'email', label: t('email'), children: <input {...inputProps('email')} type="email" autoComplete="email" inputMode="email" required onChange={(e) => set('email', e.target.value)} /> })}
            <div className="sm:col-span-2">
              {Field({ k: 'company', label: t('company'), optional: true, children: <input {...inputProps('company')} type="text" autoComplete="organization" onChange={(e) => set('company', e.target.value)} /> })}
            </div>
            {Field({ k: 'projectType', label: t('projectType'), children: select('projectType', PROJECT_TYPES, 'projectTypes') })}
            {Field({ k: 'budget', label: t('budget'), children: select('budget', BUDGETS, 'budgets') })}
            <div className="sm:col-span-2">{Field({ k: 'timeline', label: t('timeline'), children: select('timeline', TIMELINES, 'timelines') })}</div>
            <div className="sm:col-span-2">
              {Field({
                k: 'message',
                label: t('message'),
                children: <textarea {...inputProps('message')} rows={5} placeholder={t('messagePlaceholder')} required onChange={(e) => set('message', e.target.value)} className={cn(inputProps('message').className, 'resize-y')} />,
              })}
            </div>

            {/* Honeypot: hidden from people and assistive tech, tempting for bots */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor={id('website')}>{t('honeypot')}</label>
              <input id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set('website', e.target.value)} />
            </div>

            <div className="flex flex-col gap-4 pt-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
              <div aria-live="assertive" className="text-sm text-danger">
                {serverError ?? (hasErrors && status !== 'sending' ? t('errors.summary') : null)}
              </div>
              <button
                type="submit"
                disabled={status === 'sending'}
                className="group inline-flex items-center justify-center gap-3 self-start rounded-full bg-accent px-8 py-4 font-medium text-accent-ink transition-colors duration-500 hover:bg-fg disabled:cursor-wait disabled:opacity-80 sm:self-auto"
              >
                {status === 'sending' ? (
                  <>
                    <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-accent-ink/30 border-t-accent-ink" />
                    {t('sending')}
                  </>
                ) : (
                  <>
                    {t('submit')}
                    <span aria-hidden="true" className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
                      →
                    </span>
                  </>
                )}
              </button>
            </div>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}
