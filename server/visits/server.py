"""Counts visits to gcginnovate.com without cookies and without keeping addresses.

The site sends one small POST for each page it shows: the page, the site the visitor came
from (host name only), the kind of screen, and whether this is the first page of the visit.
This service adds one to a counter for that day. No address, no identifier and no single
visit is ever written down, so there is nothing here that could be tied to a person.

    python3 server.py              run the service
    python3 server.py report 30    print the last 30 days

See README.md beside this file for how it is deployed.
"""

import json
import os
import re
import sqlite3
import sys
import threading
import time
from collections import deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ORIGINS = {
    origin.strip().rstrip('/')
    for origin in os.environ.get(
        'ALLOWED_ORIGINS', 'https://gcginnovate.com,https://www.gcginnovate.com'
    ).split(',')
    if origin.strip()
}
PORT = int(os.environ.get('PORT', '8080'))
DB = os.environ.get('VISITS_DB', '/data/visits.db')
PATHS = {'/website-visit', '/'}

# Only these are counted by name. Anything else is counted together as OTHER, so a made-up
# address cannot fill the table.
PAGES = {
    '/',
    '/tutoring/',
    '/vr-in-schools/',
    '/excellency-program/',
    '/research/',
    '/contact/',
    '/privacy/',
    '/terms/',
}
OTHER = '(other)'
DIRECT = '(direct)'
SCREENS = {'phone', 'tablet', 'desktop'}
EVENTS = {'contact-sent'}

MAX_BODY = 2000
MAX_NAMES_A_DAY = 200  # different sources or campaigns kept by name per day
# The visitor's address is held in memory only, to stop one sender inflating the numbers,
# and is forgotten within the hour. The site's privacy policy says so.
PER_VISITOR = (120, 3500)
FORGET_EVERY = 30

HOST = re.compile(r'^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$')
CAMPAIGN = re.compile(r'^[a-z0-9][a-z0-9._-]{0,39}$')
ROBOT = re.compile(r'bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor', re.I)

lock = threading.Lock()
recent = {}


def log(text):
    print(time.strftime('%Y-%m-%d %H:%M:%S'), text, file=sys.stderr, flush=True)


def today():
    return time.strftime('%Y-%m-%d', time.gmtime())


def open_db():
    db = sqlite3.connect(DB, timeout=10)
    db.execute(
        'CREATE TABLE IF NOT EXISTS counts ('
        'day TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL, n INTEGER NOT NULL, '
        'PRIMARY KEY (day, kind, name))'
    )
    return db


def add(db, day, kind, name):
    if kind in ('from', 'campaign'):
        known = db.execute(
            'SELECT 1 FROM counts WHERE day = ? AND kind = ? AND name = ?', (day, kind, name)
        ).fetchone()
        if not known:
            names = db.execute(
                'SELECT COUNT(*) FROM counts WHERE day = ? AND kind = ?', (day, kind)
            ).fetchone()[0]
            if names >= MAX_NAMES_A_DAY:
                name = OTHER
    db.execute(
        'INSERT INTO counts (day, kind, name, n) VALUES (?, ?, ?, 1) '
        'ON CONFLICT (day, kind, name) DO UPDATE SET n = n + 1',
        (day, kind, name),
    )


def forget():
    """Drops every address that has not been seen within the window."""
    limit, window = PER_VISITOR
    oldest = time.time() - window
    with lock:
        for visitor in list(recent):
            times = recent[visitor]
            while times and times[0] < oldest:
                times.popleft()
            if not times:
                del recent[visitor]


def keep_forgetting():
    while True:
        time.sleep(FORGET_EVERY)
        forget()


def within_limits(visitor):
    limit, window = PER_VISITOR
    now = time.time()
    with lock:
        times = recent.setdefault(visitor, deque())
        while times and times[0] < now - window:
            times.popleft()
        if len(times) >= limit:
            return False
        times.append(now)
        return True


def source(value):
    """The host a visitor came from, or DIRECT. Never a full address, never a search term."""
    host = str(value or '').strip().lower().rstrip('.')
    if host.startswith('www.'):
        host = host[4:]
    if not host or len(host) > 80 or not HOST.match(host):
        return DIRECT
    return host


def read_hit(fields):
    """Turns what the page sent into the counters to raise. Unknown values are dropped."""
    event = str(fields.get('e') or '')
    if event:
        return [('event', event)] if event in EVENTS else []
    page = str(fields.get('p') or '')
    page = page if page in PAGES else OTHER
    counters = [('view', page)]
    if fields.get('v') in (1, '1', True):
        counters.append(('visit', page))
        counters.append(('from', source(fields.get('r'))))
        screen = str(fields.get('w') or '')
        if screen in SCREENS:
            counters.append(('screen', screen))
        campaign = str(fields.get('c') or '').strip().lower()
        if CAMPAIGN.match(campaign):
            counters.append(('campaign', campaign))
    return counters


def count(counters):
    if not counters:
        return
    day = today()
    with lock:
        db = open_db()
        try:
            with db:
                for kind, name in counters:
                    add(db, day, kind, name)
        finally:
            db.close()


class Handler(BaseHTTPRequestHandler):
    server_version = 'gcg-visits'
    sys_version = ''

    def log_message(self, *args):
        pass  # no request log: it would hold visitor addresses

    def origin(self):
        origin = (self.headers.get('Origin') or '').rstrip('/')
        return origin if origin in ORIGINS else None

    def done(self, origin=None, status=204):
        self.send_response(status)
        if origin:
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Vary', 'Origin')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_OPTIONS(self):
        origin = self.origin()
        self.send_response(204 if origin else 403)
        if origin:
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Access-Control-Allow-Methods', 'POST')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
            self.send_header('Access-Control-Max-Age', '86400')
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_GET(self):
        self.done(status=404)

    def do_POST(self):
        if self.path.split('?')[0] not in PATHS:
            return self.done(status=404)
        origin = self.origin()
        if not origin:
            return self.done(status=403)
        try:
            length = int(self.headers.get('Content-Length') or 0)
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY:
            return self.done(origin, 400)
        try:
            fields = json.loads(self.rfile.read(length).decode('utf-8'))
        except (ValueError, UnicodeDecodeError):
            return self.done(origin, 400)
        if not isinstance(fields, dict):
            return self.done(origin, 400)
        # Programs that only pretend to be visitors are answered but not counted.
        if ROBOT.search(self.headers.get('User-Agent') or ''):
            return self.done(origin)
        visitor = self.headers.get('X-Real-IP') or self.client_address[0]
        if not within_limits(visitor):
            return self.done(origin)
        try:
            count(read_hit(fields))
        except sqlite3.Error as problem:
            log(f'could not count: {problem}')
            return self.done(origin, 503)
        self.done(origin)


def report(days):
    """Prints the last days as plain text. Days are UTC days."""
    db = sqlite3.connect(f'file:{DB}?mode=ro', uri=True)
    first = time.strftime('%Y-%m-%d', time.gmtime(time.time() - (days - 1) * 86400))
    rows = db.execute(
        'SELECT day, kind, name, n FROM counts WHERE day >= ? ORDER BY day', (first,)
    ).fetchall()
    db.close()
    by_day, totals = {}, {}
    for day, kind, name, n in rows:
        slot = by_day.setdefault(day, {'visit': 0, 'view': 0, 'event': 0})
        if kind in slot:
            slot[kind] += n
        totals.setdefault(kind, {})
        totals[kind][name] = totals[kind].get(name, 0) + n

    def total(kind):
        return sum(totals.get(kind, {}).values())

    def top(kind, most=10):
        names = sorted(totals.get(kind, {}).items(), key=lambda item: (-item[1], item[0]))
        return names[:most]

    print(f'gcginnovate.com, last {days} days (UTC days, from {first})')
    print(f'visits: {total("visit")}   pages shown: {total("view")}   '
          f'messages sent from the form: {totals.get("event", {}).get("contact-sent", 0)}')
    for title, kind in (
        ('Pages shown', 'view'),
        ('First page of a visit', 'visit'),
        ('Where visitors came from', 'from'),
        ('Campaigns (utm_source)', 'campaign'),
        ('Screens', 'screen'),
    ):
        if totals.get(kind):
            print(f'\n{title}')
            for name, n in top(kind):
                print(f'  {n:6d}  {name}')
    if by_day:
        print('\nBy day          visits  pages  messages')
        for day in sorted(by_day):
            slot = by_day[day]
            print(f'  {day}  {slot["visit"]:6d} {slot["view"]:6d} {slot["event"]:9d}')
    else:
        print('\nNothing counted yet.')


def main():
    if len(sys.argv) > 1 and sys.argv[1] == 'report':
        days = int(sys.argv[2]) if len(sys.argv) > 2 else 30
        return report(max(1, min(days, 3660)))
    open_db().close()
    threading.Thread(target=keep_forgetting, daemon=True).start()
    log(f'counting visits for {", ".join(sorted(ORIGINS))} on port {PORT}')
    ThreadingHTTPServer(('0.0.0.0', PORT), Handler).serve_forever()


if __name__ == '__main__':
    main()
