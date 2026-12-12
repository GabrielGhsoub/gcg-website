"""
The contact form of gcginnovate.com.

The site itself is static (GitHub Pages), so its contact form posts here: a small web service
next to GCG's own mail server. It checks the message and hands it to that mail server, which
delivers it to contact@gcginnovate.com with the visitor's address as Reply-To, so answering
the email answers them. Only Python's standard library; see README.md for how it is run.
"""

import json
import os
import re
import smtplib
import sys
import threading
import time
from collections import deque
from email.headerregistry import Address
from email.message import EmailMessage
from email.utils import formatdate, make_msgid
from html import escape
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs

TO = os.environ.get('CONTACT_TO', 'contact@gcginnovate.com')
SENDER = os.environ.get('CONTACT_FROM', 'website@gcginnovate.com')
SMTP_HOST = os.environ.get('SMTP_HOST', 'postfix')
SMTP_PORT = int(os.environ.get('SMTP_PORT', '25'))
SITE = os.environ.get('SITE_URL', 'https://gcginnovate.com')
ORIGINS = {
    origin.strip()
    for origin in os.environ.get(
        'ALLOWED_ORIGINS', 'https://gcginnovate.com,https://www.gcginnovate.com'
    ).split(',')
    if origin.strip()
}
PORT = int(os.environ.get('PORT', '8080'))
PATHS = {'/website-contact', '/'}

# The topics of the form, as the site sends them.
TOPICS = {
    'tutoring': 'Tutoring',
    'vr': 'VR in schools',
    'excellency': 'Excellency Program',
    'research': 'Research',
    'other': 'Something else',
}

LIMITS = {'name': 100, 'email': 200, 'organisation': 150, 'message': 5000}
MIN_MESSAGE = 10
MAX_LINKS = 3
# A person needs longer than this to fill in the form; a script does not.
MIN_SECONDS = 3
MAX_BODY = 32_000
# At most this many messages per visitor address per hour, and in all per day.
PER_VISITOR = (5, 3600)
PER_DAY = (200, 86400)

EMAIL = re.compile(r"^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$")
LINK = re.compile(r'https?://|www\.', re.IGNORECASE)

lock = threading.Lock()
by_visitor: dict[str, deque] = {}
all_messages: deque = deque()


def log(text):
    # Outcomes only: no names, addresses or messages in the log.
    print(time.strftime('%Y-%m-%d %H:%M:%S'), text, flush=True)


def within_limits(visitor):
    now = time.time()
    with lock:
        mine = by_visitor.setdefault(visitor, deque())
        for times, (_, span) in ((mine, PER_VISITOR), (all_messages, PER_DAY)):
            while times and now - times[0] > span:
                times.popleft()
        if len(mine) >= PER_VISITOR[0] or len(all_messages) >= PER_DAY[0]:
            return False
        mine.append(now)
        all_messages.append(now)
        if len(by_visitor) > 5000:
            for key in [key for key, times in by_visitor.items() if not times]:
                del by_visitor[key]
        return True


def one_line(text):
    return ' '.join(text.split())


def read_form(fields):
    """The checked form, or the reason it cannot be sent ('quiet' means: looks like a bot)."""

    def field(name):
        return (fields.get(name) or [''])[0].replace('\r\n', '\n').strip()

    if field('website'):
        return None, 'quiet'
    started = field('started')
    if started:
        try:
            if time.time() - int(started) / 1000 < MIN_SECONDS:
                return None, 'quiet'
        except ValueError:
            return None, 'quiet'

    form = {
        'name': one_line(field('name')),
        'email': field('email'),
        'organisation': one_line(field('organisation')),
        'topic': TOPICS.get(field('topic'), ''),
        'message': field('message'),
    }
    for name, limit in LIMITS.items():
        if len(form[name]) > limit:
            return None, 'too-long'
    if not form['name']:
        return None, 'name'
    if not EMAIL.match(form['email']):
        return None, 'email'
    if len(form['message']) < MIN_MESSAGE:
        return None, 'message'
    if len(LINK.findall(form['message'])) > MAX_LINKS:
        return None, 'links'
    return form, None


def compose(form):
    message = EmailMessage()
    subject = f"Website: {form['topic']} – {form['name']}" if form['topic'] else f"Website: {form['name']}"
    message['Subject'] = subject
    message['From'] = Address(f"{form['name']} via gcginnovate.com", addr_spec=SENDER)
    message['To'] = TO
    message['Reply-To'] = Address(form['name'], addr_spec=form['email'])
    message['Date'] = formatdate()
    message['Message-ID'] = make_msgid(domain=SENDER.split('@')[1])
    lines = [
        f"Name: {form['name']}",
        f"Email: {form['email']}",
    ]
    if form['organisation']:
        lines.append(f"School or organisation: {form['organisation']}")
    lines.append(f"Topic: {form['topic'] or 'not given'}")
    lines += [
        '',
        form['message'],
        '',
        '--',
        'Sent from the contact form on gcginnovate.com.',
        'Reply to this email to answer them directly.',
    ]
    message.set_content('\n'.join(lines))
    return message


def send(message):
    with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=20) as smtp:
        smtp.send_message(message, from_addr=SENDER, to_addrs=[TO])


PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>{title} | GCG</title>
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#f7f8fc;color:#07075b;
font:17px/1.6 system-ui,sans-serif}}main{{max-width:32rem;padding:2rem}}h1{{font-size:1.75rem;margin:0 0 .5rem}}
a{{color:#07075b;font-weight:700}}</style></head>
<body><main><h1>{title}</h1><p>{text}</p><p><a href="{back}">Back to gcginnovate.com</a></p></main></body></html>"""

PROBLEMS = {
    'name': 'Please give your name.',
    'email': 'Please give an email address we can answer.',
    'message': 'Please write a little more in your message.',
    'links': 'Please send links by email instead.',
    'too-long': 'Your message is too long for the form: please send it by email.',
    'limit': 'Too many messages were sent from here: please try again later or write by email.',
    'origin': 'Please send your message from the contact page of gcginnovate.com.',
    'size': 'Your message is too long for the form: please send it by email.',
    'unavailable': 'The form could not send your message just now.',
}


class Handler(BaseHTTPRequestHandler):
    server_version = 'gcg-contact'
    sys_version = ''

    def log_message(self, *args):
        pass

    def origin(self):
        origin = self.headers.get('Origin', '')
        if origin in ORIGINS:
            return origin
        referer = self.headers.get('Referer', '')
        if not origin and any(referer.startswith(allowed + '/') for allowed in ORIGINS):
            return referer.split('/', 3)[0] + '//' + referer.split('/', 3)[2]
        return None

    def reply(self, status, result, origin=None):
        wants_json = 'application/json' in self.headers.get('Accept', '')
        if wants_json:
            body = json.dumps(result).encode()
            kind = 'application/json'
        else:
            if result.get('ok'):
                title, text = 'Thank you.', 'Your message is on its way to GCG. We will answer by email.'
            else:
                title = 'Your message was not sent.'
                text = PROBLEMS.get(result.get('error'), PROBLEMS['unavailable'])
                text += f' You can also write to <a href="mailto:{TO}">{TO}</a>.'
            body = PAGE.format(title=title, text=text, back=escape(SITE + '/contact/')).encode()
            kind = 'text/html; charset=utf-8'
        self.send_response(status)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Robots-Tag', 'noindex')
        if origin:
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Vary', 'Origin')
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        origin = self.origin()
        self.send_response(204 if origin else 403)
        if origin:
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Access-Control-Allow-Methods', 'POST')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type, Accept')
            self.send_header('Access-Control-Max-Age', '86400')
            self.send_header('Vary', 'Origin')
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_GET(self):
        body = b'GCG contact form\n'
        self.send_response(200)
        self.send_header('Content-Type', 'text/plain; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path.split('?')[0] not in PATHS:
            self.send_error(404)
            return
        origin = self.origin()
        if not origin:
            log('refused: not sent from the site')
            self.reply(403, {'ok': False, 'error': 'origin'})
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
        except ValueError:
            length = -1
        if length < 0 or length > MAX_BODY:
            log('refused: too large')
            self.reply(413, {'ok': False, 'error': 'size'}, origin)
            return
        raw = self.rfile.read(length).decode('utf-8', 'replace')
        form, problem = read_form(parse_qs(raw, keep_blank_values=True))
        if problem == 'quiet':
            # Looks like a script: answer as if sent, so it learns nothing.
            log('dropped: looks automated')
            self.reply(200, {'ok': True}, origin)
            return
        if problem:
            log(f'refused: {problem}')
            self.reply(400, {'ok': False, 'error': problem}, origin)
            return
        visitor = self.headers.get('X-Real-IP') or self.client_address[0]
        if not within_limits(visitor):
            log('refused: over the limit')
            self.reply(429, {'ok': False, 'error': 'limit'}, origin)
            return
        try:
            send(compose(form))
        except Exception as error:  # noqa: BLE001 - any failure means the visitor must hear it
            log(f'failed: {type(error).__name__}')
            self.reply(502, {'ok': False, 'error': 'unavailable'}, origin)
            return
        log('sent')
        self.reply(200, {'ok': True}, origin)


if __name__ == '__main__':
    server = ThreadingHTTPServer(('0.0.0.0', PORT), Handler)
    server.daemon_threads = True
    log(f'listening on {PORT}, delivering to {TO}')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        sys.exit(0)
