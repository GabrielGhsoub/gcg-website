# Contact form service

The form on the Contact page posts to `https://mail.gcginnovate.com/website-contact`. That address
belongs to GCG's own mail server (Mailcow), not to GitHub Pages, so nothing here is deployed by
pushing to `main`: the service runs on GCG's server and is updated by hand.

How a message travels:

1. When somebody enters the form, the page asks that address for a pass (GET). It then posts the
   form with it (`name`, `email`, `organisation`, `topic`, `message`, `pass`, and the hidden
   `website` trap). The address is in the script, not in the HTML, because spam programs read the
   HTML and post without opening the page.
2. The mail server's nginx passes it to the container `gcg-contact` (file
   `/opt/mailcow-dockerized/data/conf/nginx/site.gcg-contact.custom`).
3. `server.py` checks it (origin, trap, pass, lengths, links, 5 per visitor per hour, 200 a day)
   and hands it to the mail server's postfix on the internal network. No account or password is
   involved: postfix trusts its own Docker network.
4. The mail server's spam filter judges it like any other mail. It arrives at
   `contact@gcginnovate.com` from that same address, with the visitor's name and the visitor as
   Reply-To. Sender and receiver are the same on purpose: otherwise the filter counts the
   Reply-To of a stranger as spoofing.

A pass is signed, works from 3 seconds to 12 hours after it was given, and for one message. The
signing key is new at every start of the service; the page then asks for another pass by itself.

On the server the service lives in `/opt/gcg-contact/` (`server.py` and `run.sh`, which recreates
the container). To change it, edit `server.py` here, copy it there and run `run.sh`. The log holds
outcomes only (`docker logs gcg-contact`), never names, addresses or messages, and nginx keeps no
access log for this address: the privacy policy promises both.
