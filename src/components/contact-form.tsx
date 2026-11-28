'use client';

import { useState } from 'react';

type State = 'idle' | 'submitting' | 'success' | 'error';

export function ContactForm({ projectTypes }: { projectTypes: string[] }) {
  const [state, setState] = useState<State>('idle');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setState('submitting');
    setErrors({});
    setMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setState('error');
        if (payload?.details && typeof payload.details === 'object') {
          setErrors(payload.details as Record<string, string>);
        }
        setMessage(payload?.error ?? 'Your message could not be sent. Please try again.');
        return;
      }

      setState('success');
      setMessage(
        payload?.emailDelivered
          ? 'Message received and a notification email was delivered. I will reply personally.'
          : 'Message received and saved. I will reply personally — email notification is not configured on this deployment.',
      );
      form.reset();
    } catch {
      setState('error');
      setMessage('Network error. Please check your connection and try again.');
    }
  }

  return (
    <form className="panel" onSubmit={onSubmit} noValidate aria-describedby="contact-status">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="field">
          <label className="label" htmlFor="name">
            Name
          </label>
          <input className="input" id="name" name="name" required autoComplete="name" maxLength={120} />
          {errors.name ? <p className="error-text">{errors.name}</p> : null}
        </div>
        <div className="field">
          <label className="label" htmlFor="email">
            Email
          </label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" maxLength={160} />
          {errors.email ? <p className="error-text">{errors.email}</p> : null}
        </div>
        <div className="field">
          <label className="label" htmlFor="subject">
            Subject
          </label>
          <input className="input" id="subject" name="subject" required maxLength={160} />
          {errors.subject ? <p className="error-text">{errors.subject}</p> : null}
        </div>
        <div className="field">
          <label className="label" htmlFor="projectType">
            Project type
          </label>
          <select className="select" id="projectType" name="projectType" defaultValue={projectTypes[0]}>
            {projectTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div className="field sm:col-span-2">
          <label className="label" htmlFor="body">
            Message
          </label>
          <textarea className="input" id="body" name="body" rows={7} required maxLength={5000} />
          {errors.body ? <p className="error-text">{errors.body}</p> : null}
          <p className="help">Tell me about the project, timeline and anything already built.</p>
        </div>
        <div className="hidden" aria-hidden="true">
          <label htmlFor="company">Company</label>
          <input id="company" name="company" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button className="btn btn--gold" type="submit" disabled={state === 'submitting'}>
          {state === 'submitting' ? 'Sending…' : 'Send message'}
        </button>
        <p
          id="contact-status"
          role="status"
          aria-live="polite"
          className={state === 'error' ? 'error-text' : 'muted text-sm'}
        >
          {message}
        </p>
      </div>
    </form>
  );
}
