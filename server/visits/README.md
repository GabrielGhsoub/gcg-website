# Visit counter

Each page of the site tells `https://mail.gcginnovate.com/website-visit` that it was opened
(`src/visits.ts`). That address belongs to GCG's own mail server (Mailcow), not to GitHub Pages, so
nothing here is deployed by pushing to `main`: the service runs on GCG's server and is updated by
hand.

What is kept is one table of daily totals: pages shown, first pages of a visit, the names of the
sites visitors came from, kinds of screen, campaigns, and messages sent with the contact form.
There is no cookie, nothing is saved in the browser, and no address, browser or time of a visit is
written down. The visitor's IP address is held in memory for less than an hour, to stop one sender
inflating the numbers. The privacy policy promises all of this: change both together.

To read the numbers, on the server (30 days when no number is given):

    sudo gcg-visits 7

To see where a flyer, a post or an advert brings people from, name it in the link:
`https://gcginnovate.com/vr-in-schools/?utm_source=flyer`. It then has its own line under
"Campaigns".

What is not counted: robots, test programs, copies of the site on other addresses, and visitors
whose browser blocks such requests. Reloading a page or going back to it counts as a page shown,
not as a new visit. Days are UTC days.

On the server the service lives in `/opt/gcg-visits/`: `server.py`, `run.sh` (recreates the
container `gcg-visits`) and `data/visits.db` (the totals). The mail server's nginx passes the
address to it with `/opt/mailcow-dockerized/data/conf/nginx/site.gcg-visits.custom`, without an
access log. To change it, edit `server.py` here, copy it there and run `run.sh`.
A new page of the site must be added to `PAGES` in `server.py`, or it is counted as `(other)`.
