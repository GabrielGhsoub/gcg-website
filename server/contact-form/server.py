"""
The contact form of gcginnovate.com.

The site itself is static (GitHub Pages), so its contact form posts here: a small web service
next to GCG's own mail server. It checks the message and hands it to that mail server, which
delivers it to contact@gcginnovate.com with the visitor's address as Reply-To, so answering
the email answers them. Only Python's standard library; see README.md for how it is run.

A message needs a pass: the script of the Contact page asks for one when somebody starts to
fill in the form, and sends it along. Programs that post the form without opening the page do
not have one, and that is how spam arrives.
"""

import hashlib
import hmac
import json
import os
import re
import secrets
import smtplib
import sys
import threading
import time
from collections import deque
from email.headerregistry import Address
from email.message import EmailMessage
from email.utils import formatdate, make_msgid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs

TO = os.environ.get('CONTACT_TO', 'contact@gcginnovate.com')
# The same address as TO on purpose: the spam filter knows that as the mark of a contact form and
# does not count the visitor's Reply-To against the message.
SENDER = os.environ.get('CONTACT_FROM', TO)
SMTP_HOST = os.environ.get('SMTP_HOST', 'postfix')
SMTP_PORT = int(os.environ.get('SMTP_PORT', '25'))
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
# A pass works from this many seconds after it was given (a person needs longer to fill in the
# form, and the page waits if they do not) until it is this old, and for one message.
PASS_FROM = 3
PASS_UNTIL = 12 * 3600
MAX_BODY = 32_000
# At most this many messages per visitor address per hour, and in all per day. The privacy
# policy promises that an address is forgotten within the hour: `forget` sees to that.
PER_VISITOR = (5, 3500)
PER_DAY = (200, 86400)
FORGET_EVERY = 30

EMAIL = re.compile(r"^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$")
# https://www.example.com is one link, not two.
LINK = re.compile(r'https?://|(?<!//)\bwww\.', re.IGNORECASE)

lock = threading.Lock()
by_visitor: dict[str, deque] = {}
all_messages: deque = deque()
# Passes are signed, not kept. The key is new at every start: the page then asks for another.
key = secrets.token_bytes(32)
used_passes: dict[str, float] = {}


def log(text):
    # Outcomes only: no names, addresses or messages in the log.
    print(time.strftime('%Y-%m-%d %H:%M:%S'), text, flush=True)


def sign(text):
    return hmac.new(key, text.encode(), hashlib.sha256).hexdigest()


def new_pass():
    text = f'{int(time.time())}.{secrets.token_hex(8)}'
    return f'{text}.{sign(text)}'


def pass_problem(value):
    """Why a pass does not count, or None when it does."""
    given, _, rest = value.partition('.')
    nonce, _, signature = rest.partition('.')
    if not hmac.compare_digest(sign(f'{given}.{nonce}').encode(), signature.encode()):
        return 'pass'
    age = time.time() - int(given)
    return None if PASS_FROM <= age <= PASS_UNTIL else 'pass'


def use_pass(value):
    """Takes the pass for one message; False if it was used before."""
    with lock:
        if value in used_passes:
            return False
        used_passes[value] = time.time()
        return True


def return_pass(value):
    with lock:
        used_passes.pop(value, None)


def forget():
    """Drops visitor addresses and used passes as soon as they are no longer needed."""
    now = time.time()
    with lock:
        for visitor, times in list(by_visitor.items()):
            while times and now - times[0] > PER_VISITOR[1]:
                times.popleft()
            if not times:
                del by_visitor[visitor]
        while all_messages and now - all_messages[0] > PER_DAY[1]:
            all_messages.popleft()
        for value, used in list(used_passes.items()):
            if now - used > PASS_UNTIL:
                del used_passes[value]


def keep_forgetting():
    while True:
        time.sleep(FORGET_EVERY)
        forget()


def within_limits(visitor):
    forget()
    with lock:
        if len(by_visitor.get(visitor, ())) >= PER_VISITOR[0] or len(all_messages) >= PER_DAY[0]:
            return False
        now = time.time()
        by_visitor.setdefault(visitor, deque()).append(now)
        all_messages.append(now)
        return True


def one_line(text):
    return ' '.join(text.split())


def read_form(fields):
    """The checked form, or the reason it cannot be sent."""

    def field(name):
        return (fields.get(name) or [''])[0].replace('\r\n', '\n').strip()

    # Both are answered with an error, never with a false "sent": if it was a person after all,
    # the page tells them and offers email instead.
    if field('website'):
        return None, 'trap'
    problem = pass_problem(field('pass'))
    if problem:
        return None, problem

    form = {
        'name': one_line(field('name')),
        'email': field('email'),
        'organisation': one_line(field('organisation')),
        'topic': TOPICS.get(field('topic'), ''),
        'message': field('message'),
        'pass': field('pass'),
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
        body = json.dumps(result).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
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
            self.send_header('Access-Control-Allow-Methods', 'GET, POST')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type, Accept')
            self.send_header('Access-Control-Max-Age', '86400')
            self.send_header('Vary', 'Origin')
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_GET(self):
        # The page asks for a pass; anyone else only learns that the service is up.
        origin = self.origin()
        self.reply(200, {'ok': True, 'pass': new_pass()} if origin else {'ok': True}, origin)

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
        if problem:
            log(f'refused: {problem}')
            self.reply(400, {'ok': False, 'error': problem}, origin)
            return
        if not use_pass(form['pass']):
            log('refused: pass used before')
            self.reply(400, {'ok': False, 'error': 'pass'}, origin)
            return
        visitor = self.headers.get('X-Real-IP') or self.client_address[0]
        if not within_limits(visitor):
            return_pass(form['pass'])
            log('refused: over the limit')
            self.reply(429, {'ok': False, 'error': 'limit'}, origin)
            return
        try:
            send(compose(form))
        except Exception as error:  # noqa: BLE001 - any failure means the visitor must hear it
            return_pass(form['pass'])
            log(f'failed: {type(error).__name__}')
            self.reply(502, {'ok': False, 'error': 'unavailable'}, origin)
            return
        log('sent')
        self.reply(200, {'ok': True}, origin)


if __name__ == '__main__':
    server = ThreadingHTTPServer(('0.0.0.0', PORT), Handler)
    server.daemon_threads = True
    threading.Thread(target=keep_forgetting, daemon=True).start()
    log(f'listening on {PORT}, delivering to {TO}')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        sys.exit(0)
