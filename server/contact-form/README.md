# Contact form service

The form on the Contact page posts to `https://mail.gcginnovate.com/website-contact`. That address
belongs to GCG's own mail server (Mailcow), not to GitHub Pages, so nothing here is deployed by
pushing to `main`: the service runs on GCG's server and is updated by hand.

How a message travels:

1. The browser posts the form (`name`, `email`, `organisation`, `topic`, `message`, plus the
   hidden `website` trap and the `started` time) to the address above.
2. The mail server's nginx passes it to the container `gcg-contact` (file
   `/opt/mailcow-dockerized/data/conf/nginx/site.gcg-contact.custom`).
3. `server.py` checks it (origin, trap, time, lengths, links, 5 per visitor per hour, 200 a day)
   and hands it to the mail server's postfix on the internal network. No account or password is
   involved: postfix trusts its own Docker network.
4. It arrives at `contact@gcginnovate.com` from `website@gcginnovate.com`, with the visitor as
   Reply-To.

On the server the service lives in `/opt/gcg-contact/` (`server.py` and `run.sh`, which recreates
the container). To change it, edit `server.py` here, copy it there and run `run.sh`. The log holds
outcomes only (`docker logs gcg-contact`), never names, addresses or messages.
