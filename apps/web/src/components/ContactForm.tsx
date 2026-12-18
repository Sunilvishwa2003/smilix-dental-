'use client';
import { useRef, useState, type FormEvent } from 'react';
import { API } from '../lib';
import {submissionAttempt,type SubmissionAttempt} from '../submission-request';

type FormState = 'idle' | 'loading' | 'success' | 'error';

export default function ContactForm() {
  const [state, setState] = useState<FormState>('idle');
  const submitting = useRef(false);
  const attempt=useRef<SubmissionAttempt|null>(null);
  const [invalid,setInvalid]=useState<Record<string,string>>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState('loading');
    try {
      const body=JSON.stringify(data);attempt.current=submissionAttempt(attempt.current,body);
      const response = await fetch(`${API}/api/contact`, {
        signal:AbortSignal.timeout(20000),
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key':attempt.current.key },
        body
      });
      const result=await response.json().catch(()=>({}));
      if (response.status!==201||result.message!=='Enquiry received') throw new Error('Unverified enquiry response');
      form.reset();attempt.current=null;
      setState('success');
    } catch {
      setState('error');
    } finally {
      submitting.current = false;
      setState(current => current === 'loading' ? 'idle' : current);
    }
  }

  return <form className="form-card contact-form" onSubmit={submit} onInvalidCapture={event=>{const field=event.target as HTMLInputElement;if(field.name)setInvalid(v=>({...v,[field.name]:field.validationMessage}))}} onInputCapture={event=>{const field=event.target as HTMLInputElement;if(field.name&&field.validity.valid)setInvalid(v=>({...v,[field.name]:''}))}}>
    <h3>Send an enquiry</h3>{process.env.NEXT_PUBLIC_BOOKING_EMAIL_ENABLED==='false'&&<p>Email notifications are unavailable. Submitted enquiries are saved in the admin inbox.</p>}
    <div className="field"><label htmlFor="contact-name">Name</label><input id="contact-name" aria-invalid={!!invalid.name} aria-describedby={invalid.name?'contact-name-error':undefined} name="name" type="text" autoComplete="name" minLength={2} maxLength={100} required />{invalid.name&&<small id="contact-name-error" className="error" role="alert">{invalid.name}</small>}</div>
    <div className="field"><label htmlFor="contact-email">Email</label><input id="contact-email" aria-invalid={!!invalid.email} aria-describedby={invalid.email?'contact-email-error':undefined} name="email" type="email" autoComplete="email" maxLength={254} required />{invalid.email&&<small id="contact-email-error" className="error" role="alert">{invalid.email}</small>}</div>
    <div className="field"><label htmlFor="contact-phone">Phone (optional)</label><input id="contact-phone" aria-invalid={!!invalid.phone} aria-describedby={invalid.phone?'contact-phone-error':undefined} name="phone" type="tel" autoComplete="tel" maxLength={20} />{invalid.phone&&<small id="contact-phone-error" className="error" role="alert">{invalid.phone}</small>}</div>
    <div className="field"><label htmlFor="contact-message">Message</label><textarea id="contact-message" aria-invalid={!!invalid.message} aria-describedby={invalid.message?'contact-message-error':undefined} name="message" minLength={5} maxLength={2000} required />{invalid.message&&<small id="contact-message-error" className="error" role="alert">{invalid.message}</small>}</div>
    <button className="button" type="submit" disabled={state === 'loading'}>{state === 'loading' ? 'Sending…' : state === 'error' ? 'Retry enquiry ↗' : 'Send enquiry ↗'}</button>
    {state === 'loading' && <p className="muted" role="status" aria-live="polite">Sending your enquiry…</p>}
    {state === 'success' && <p className="success" role="status" aria-live="polite">Enquiry received. The clinic will respond when available.</p>}
    {state === 'error' && <p className="error" role="alert">We couldn’t send your enquiry. Your entries are kept. The free API may take about a minute to wake up; wait, then retry without changing the details.</p>}
  </form>;
}
