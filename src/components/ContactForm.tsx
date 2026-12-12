import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { Check } from 'lucide-react'
import { cn } from '../lib/cn'
import { CONTACT, CONTACT_FORM, url } from '../site'
import { Arrow } from './Blocks'
import { SmartLink } from './SmartLink'

const TOPICS = [
  { value: 'tutoring', label: 'Tutoring' },
  { value: 'vr', label: 'VR in schools' },
  { value: 'excellency', label: 'Excellency Program' },
  { value: 'research', label: 'Research' },
  { value: 'other', label: 'Something else' },
] as const

/** What the mail service can answer, in words for the visitor (server/contact-form). */
const PROBLEMS: Record<string, string> = {
  name: 'Please give your name.',
  email: 'Please check your email address: we need it to answer you.',
  message: 'Please write a little more in your message.',
  links: 'The form takes at most three links. Please send the rest by email.',
  'too-long': 'Your message is longer than the form allows.',
  size: 'Your message is longer than the form allows.',
  limit: 'Several messages were just sent from here. Please try again in an hour.',
}
const UNSENT = 'Your message could not be sent just now. Please try again in a moment.'

const LABEL = 'font-display text-xs font-bold tracking-[0.1em] text-muted uppercase'

type Status =
  | { kind: 'ready' }
  | { kind: 'sending' }
  | { kind: 'sent'; email: string }
  | { kind: 'failed'; problem: string; mail: string }

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  name: string
  optional?: boolean
  wide?: boolean
}

function Field({ label, optional, wide, ...input }: FieldProps) {
  return (
    <label className={cn('block', wide && 'sm:col-span-2')}>
      <span className={LABEL}>
        {label}
        {optional && <span className="contact-optional"> (optional)</span>}
      </span>
      <input {...input} className="contact-input mt-2" />
    </label>
  )
}

/** The same message as an email, for when the form cannot send it. */
function asEmail(fields: FormData): string {
  const text = (name: string) => String(fields.get(name) ?? '').trim()
  const topic = TOPICS.find((item) => item.value === text('topic'))
  const subject = topic ? `Website: ${topic.label}` : 'Website enquiry'
  const body = [text('message').slice(0, 1500), '', text('name'), text('organisation')]
    .join('\n')
    .trim()
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

/**
 * The contact form. It posts to GCG's own mail server, which mails it to the GCG inbox with the
 * visitor as Reply-To. Without JavaScript it still works as a plain form: the server then
 * answers with a short page of its own.
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: 'ready' })
  // When the form was shown: the server ignores forms sent back within seconds, as scripts do.
  const shownAt = useRef(0)
  const thanks = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    shownAt.current = Date.now()
  }, [])

  useEffect(() => {
    if (status.kind === 'sent') thanks.current?.focus()
  }, [status.kind])

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status.kind === 'sending') return
    const fields = new FormData(event.currentTarget)
    const body = new URLSearchParams()
    fields.forEach((value, key) => {
      if (typeof value === 'string') body.append(key, value)
    })
    body.set('started', String(shownAt.current))
    const mail = asEmail(fields)

    setStatus({ kind: 'sending' })
    try {
      const response = await fetch(CONTACT_FORM, {
        method: 'POST',
        body,
        headers: { Accept: 'application/json' },
      })
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (response.ok && result.ok) {
        setStatus({ kind: 'sent', email: String(fields.get('email') ?? '') })
      } else {
        setStatus({ kind: 'failed', problem: PROBLEMS[result.error ?? ''] ?? UNSENT, mail })
      }
    } catch {
      setStatus({ kind: 'failed', problem: UNSENT, mail })
    }
  }

  if (status.kind === 'sent') {
    return (
      <div className="contact-sent">
        <span className="contact-sent-mark" aria-hidden="true">
          <Check size={24} strokeWidth={2.5} />
        </span>
        <h3
          ref={thanks}
          tabIndex={-1}
          className="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink outline-none"
        >
          Thank you. Your message is on its way.
        </h3>
        <p className="mt-2 max-w-prose text-muted">
          We will answer you at <strong className="font-semibold text-ink">{status.email}</strong>.
          For anything urgent, call us on{' '}
          <a href={CONTACT.phones[0].href}>{CONTACT.phones[0].display}</a>.
        </p>
        <button
          type="button"
          className="gcg-link mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 font-medium"
          onClick={() => {
            shownAt.current = Date.now()
            setStatus({ kind: 'ready' })
          }}
        >
          <span className="gcg-link-text">Send another message</span>
          <Arrow />
        </button>
      </div>
    )
  }

  const sending = status.kind === 'sending'

  return (
    <form
      action={CONTACT_FORM}
      method="post"
      onSubmit={send}
      aria-busy={sending}
      className="contact-form grid gap-5 sm:grid-cols-2"
    >
      <Field label="Your name" name="name" autoComplete="name" maxLength={100} required />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        maxLength={200}
        required
      />
      <Field
        label="School or organisation"
        name="organisation"
        autoComplete="organization"
        maxLength={150}
        optional
        wide
      />

      <fieldset className="sm:col-span-2">
        <legend className={LABEL}>
          What is it about?<span className="contact-optional"> (optional)</span>
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TOPICS.map((topic) => (
            <label key={topic.value} className="contact-topic">
              <input type="radio" name="topic" value={topic.value} className="sr-only" />
              <span>{topic.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block sm:col-span-2">
        <span className={LABEL}>Message</span>
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          className="contact-input mt-2"
        />
      </label>

      {/* Hidden from people; scripts that fill in every field give themselves away here. */}
      <div className="contact-trap" aria-hidden="true">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {status.kind === 'failed' && (
        <p role="alert" className="contact-problem sm:col-span-2">
          {status.problem} You can also <a href={status.mail}>send it by email</a> instead.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 sm:col-span-2">
        <p className="max-w-sm text-sm text-muted">
          We use your details only to answer you. See the{' '}
          <SmartLink href={url('privacy/')}>privacy policy</SmartLink>.
        </p>
        <button
          type="submit"
          disabled={sending}
          className="gcg-btn gcg-btn-solid relative isolate inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full border px-6 font-display text-base font-bold"
        >
          {sending ? 'Sending…' : 'Send message'}
          <Arrow />
        </button>
      </div>
    </form>
  )
}
