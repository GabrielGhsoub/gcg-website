import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type InputHTMLAttributes,
} from 'react'
import { Check } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { cn } from '../lib/cn'
import { CONTACT, CONTACT_FORM, CONTACT_TOPICS as TOPICS, url } from '../site'
import { countMessage } from '../visits'
import { Arrow } from './Blocks'
import { SmartLink } from './SmartLink'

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

const LABEL = 'font-display text-sm font-bold tracking-[0.1em] text-muted uppercase sm:text-xs'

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

interface Pass {
  value: string
  /** When it arrived, on the page's own clock. */
  at: number
}

/** The server takes a pass from three seconds after it gave it. */
const PASS_WAIT = 3200

/**
 * Asks the mail server for the pass every message needs. Programs that post the form without
 * opening this page have none, which keeps their spam out of the inbox.
 */
async function askForPass(): Promise<Pass> {
  const response = await fetch(CONTACT_FORM, { headers: { Accept: 'application/json' } })
  const answer = (await response.json()) as { pass?: string }
  if (!response.ok || !answer.pass) throw new Error('No pass for the contact form')
  return { value: answer.pass, at: performance.now() }
}

async function post(body: URLSearchParams, pass: Pass) {
  // Only someone who pastes a message within three seconds ever waits here.
  const wait = pass.at + PASS_WAIT - performance.now()
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait))
  body.set('pass', pass.value)
  const response = await fetch(CONTACT_FORM, {
    method: 'POST',
    body,
    headers: { Accept: 'application/json' },
  })
  const answer = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string }
  return { ok: response.ok && answer.ok === true, error: answer.error }
}

const noUpdates = () => () => {}

/** The topic a link asked for, as in /contact/?topic=tutoring, when the form offers it. */
function topicIn(search: string): string {
  const asked = new URLSearchParams(search).get('topic')
  return TOPICS.some((topic) => topic.value === asked) ? asked! : ''
}

/**
 * The contact form. It posts to GCG's own mail server, which mails it to the GCG inbox with the
 * visitor as Reply-To. The address it posts to is left out of the HTML, where spam programs look
 * for it, so the form needs JavaScript; without it the visitor is pointed to email.
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: 'ready' })
  // False in the ready-made HTML: the button wakes up together with the script behind it.
  const awake = useSyncExternalStore(
    noUpdates,
    () => true,
    () => false,
  )
  const pass = useRef<Promise<Pass> | null>(null)
  const thanks = useRef<HTMLHeadingElement>(null)
  // The buttons of the service pages come here with their topic in the address. It is read
  // once the page is awake: the ready-made HTML is the same for every address.
  const { search } = useLocation()
  const [picked, setPicked] = useState<string | null>(null)
  const topic = picked ?? (awake ? topicIn(search) : '')

  /** Asks for a pass the first time somebody enters the form, not on every page view. */
  function preparePass(): Promise<Pass> {
    if (pass.current) return pass.current
    const asked = askForPass()
    pass.current = asked
    // A failed request is forgotten, so that sending asks again.
    asked.catch(() => {
      if (pass.current === asked) pass.current = null
    })
    return asked
  }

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
    const mail = asEmail(fields)

    setStatus({ kind: 'sending' })
    try {
      let result = await post(body, await preparePass())
      if (result.error === 'pass') {
        // The page was open for half a day, or the mail server restarted: one more try.
        pass.current = null
        result = await post(body, await preparePass())
      }
      if (result.ok) {
        pass.current = null
        setPicked('')
        countMessage()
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
          onClick={() => setStatus({ kind: 'ready' })}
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
      method="post"
      onSubmit={send}
      onFocus={() => void preparePass()}
      aria-busy={sending}
      className="contact-form grid gap-5 sm:grid-cols-2"
    >
      <noscript>
        <p className="contact-problem sm:col-span-2">
          This form needs JavaScript. Please write to{' '}
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> instead.
        </p>
      </noscript>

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
          {TOPICS.map((item) => (
            <label key={item.value} className="contact-topic">
              <input
                type="radio"
                name="topic"
                value={item.value}
                checked={topic === item.value}
                onChange={() => setPicked(item.value)}
                className="sr-only"
              />
              <span>{item.label}</span>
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
          disabled={!awake || sending}
          className="gcg-btn gcg-btn-solid relative isolate inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full border px-6 font-display text-base font-bold"
        >
          {sending ? 'Sending…' : 'Send message'}
          <Arrow />
        </button>
      </div>
    </form>
  )
}
