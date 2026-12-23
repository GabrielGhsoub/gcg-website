import { Hero } from '../components/Hero'
import { ClauseHeading, LegalContents, type Clause } from '../components/LegalContents'
import { Section } from '../components/Section'
import { CONTACT, mailto } from '../site'

const clauses = [
  { id: 'scope', title: 'Scope' },
  { id: 'information-we-collect', title: 'Information we collect' },
  { id: 'how-we-use-information', title: 'How we use information' },
  { id: 'legal-bases', title: 'Legal bases for visitors in the EEA and the UK' },
  { id: 'sharing-and-transfers', title: 'Sharing and international transfers' },
  { id: 'how-long-we-keep-it', title: 'How long we keep it' },
  { id: 'your-rights', title: 'Your rights' },
  { id: 'local-storage', title: 'Local storage' },
  { id: 'children-and-students', title: 'Children and students' },
  { id: 'security', title: 'Security' },
  { id: 'accessibility', title: 'Accessibility' },
  { id: 'contact', title: 'Contact' },
] satisfies Clause[]

export function Privacy() {
  return (
    <>
      <Hero
        eyebrow="Legal"
        title="Privacy policy"
        lead="How GCG collects, uses, protects and keeps the information you share with us."
      />
      <Section index={false}>
        <LegalContents clauses={clauses}>
          <div className="prose prose-numbered max-w-3xl leading-relaxed">
            <p className="text-sm text-muted">Last updated: 23 December 2026</p>

            <ClauseHeading clause={clauses[0]} />
            <p>
              This policy applies to information you give Ghoussoub Consulting Group (GCG) when you
              write or call us about tutoring, VR in schools, the Excellency Program or a research
              project, and to your use of this website. When a signed agreement applies, it may add
              its own privacy and confidentiality terms.
            </p>

            <ClauseHeading clause={clauses[1]} />
            <p>
              This website has no accounts and no advertising or tracking cookies. We collect what
              you choose to send us through the contact form, by email or by phone: your name, email
              address, phone number, school or organisation, and the content of your message.
            </p>
            <p>
              The contact form is handled by GCG's own mail server, which checks your message for
              spam and delivers it to our inbox. The form itself keeps no copy. To stop abuse it
              holds your IP address in memory for an hour at most, and does not write it down.
            </p>
            <p>
              We count visits ourselves, without cookies and without following anyone. A page that
              opens tells GCG's own server which page it is. The first page of a visit also gives
              the name of the site you came from, the kind of screen (phone, tablet or desktop) and
              the campaign named in the link, if there is one. When a message is sent with the
              contact form, we count that it was sent. The server only adds one to a daily total. To
              keep the totals honest it holds your IP address in memory for an hour at most, and
              does not write it down.
            </p>
            <p>
              The site is hosted on GitHub Pages. Like any web host, GitHub may log technical data
              such as IP address, browser type and the page requested in order to run and secure the
              service.
            </p>

            <ClauseHeading clause={clauses[2]} />
            <ul>
              <li>To answer your enquiry and provide the service you ask for.</li>
              <li>To prepare proposals, quotes, lesson plans or project plans.</li>
              <li>To keep the records that law and good business practice require.</li>
            </ul>
            <p>We do not sell personal information, and we do not use it for advertising.</p>

            <ClauseHeading clause={clauses[3]} />
            <p>
              Where European or UK data protection law applies, we rely on steps taken at your
              request before a contract, on the contract itself, on our legitimate interest in
              answering business communications and in knowing how much this site is used, and on
              legal obligations.
            </p>

            <ClauseHeading clause={clauses[4]} />
            <p>
              We share information only with service providers that help us operate, such as email
              and hosting providers, and with professional advisers when needed. Because GCG works
              internationally, information may be processed in Lebanon, France, the European
              Economic Area, the United States or other places where our providers operate. Where
              required, we use appropriate safeguards for international transfers.
            </p>

            <ClauseHeading clause={clauses[5]} />
            <p>
              We keep personal information only as long as needed for the purpose it was given,
              including answering your enquiry, keeping business records, resolving disputes and
              meeting legal obligations.
            </p>

            <ClauseHeading clause={clauses[6]} />
            <p>
              Depending on where you live, you may have the right to access, correct, delete or
              restrict the use of your information, to object to its use, to receive a copy, to
              withdraw consent, and to complain to a data protection authority. To make a request,
              write to us at the address below. We may need to confirm your identity first.
            </p>

            <ClauseHeading clause={clauses[7]} />
            <p>
              The site saves three things in your browser’s local storage, so the next page looks
              the way you left it: your choice of light or dark mode, whether you paused the motion,
              and the discoveries you have found for the lab notebook. It holds nothing else, and
              none of it is sent to us.
            </p>

            <ClauseHeading clause={clauses[8]} />
            <p>
              This website is not directed at children under 13. Tutoring for minors should be
              arranged by a parent, guardian, school or other authorised adult.
            </p>

            <ClauseHeading clause={clauses[9]} />
            <p>
              We use reasonable safeguards to protect information. No electronic transmission is
              completely secure, so please do not send sensitive medical, financial or confidential
              research information in a first message.
            </p>

            <ClauseHeading clause={clauses[10]} />
            <p>
              We want this site to work for everyone and aim to meet WCAG 2.2 level AA: readable
              contrast in light and dark mode, full keyboard access, visible focus, and no motion
              for visitors who prefer less. If something gets in your way, tell us the page and the
              problem and we will fix it.
            </p>

            <ClauseHeading clause={clauses[11]} />
            <p>
              Questions and requests about privacy or accessibility:{' '}
              <a href={mailto('Privacy request')}>{CONTACT.email}</a>.
            </p>
          </div>
        </LegalContents>
      </Section>
    </>
  )
}
