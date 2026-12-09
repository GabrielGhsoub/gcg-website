import { Hero } from '../components/Hero'
import { Section } from '../components/Section'
import { CONTACT, mailto } from '../site'

export function Terms() {
  return (
    <>
      <Hero
        eyebrow="Legal"
        title="Terms of use"
        lead="The terms that apply when you browse this website or contact GCG through it."
      />
      <Section index={false}>
        <div className="prose prose-numbered max-w-3xl leading-relaxed">
          <p className="text-sm text-muted">Last updated: 5 December 2026</p>

          <h2>Using this website</h2>
          <p>
            By using this website you agree to these terms. If you do not agree, please do not use
            it. These terms cover the public website only. Tutoring, school, research and
            partnership work is governed by the written agreement for that work.
          </p>

          <h2>Website content</h2>
          <p>
            The content of this website is general information about Ghoussoub Consulting Group
            (GCG) and its services. It is not legal, financial, medical or other professional
            advice. We aim to keep it accurate and current, but we do not guarantee that it is
            complete, free of errors or suited to your particular situation.
          </p>

          <h2>Services and proposals</h2>
          <p>
            Contacting us does not by itself create a client relationship or a duty of
            confidentiality. Scope, timing, fees, programmes and any other terms of a service are
            only binding once confirmed in writing.
          </p>

          <h2>Acceptable use</h2>
          <ul>
            <li>Do not attempt unauthorised access, scanning, scraping or automated abuse.</li>
            <li>Do not send unlawful, misleading, harmful or infringing content.</li>
            <li>
              Do not use the website in a way that breaks the law or the rights of other people.
            </li>
          </ul>

          <h2>Intellectual property</h2>
          <p>
            The design, text, graphics and logos on this website belong to GCG or its licensors
            unless stated otherwise. You may view and share public pages for ordinary informational
            use. You may not copy, modify, resell or republish the material without permission.
          </p>

          <h2>Links to other sites</h2>
          <p>
            This website links to other websites, such as research publishers and social networks.
            GCG is not responsible for their content, security, privacy practices or availability.
          </p>

          <h2>Disclaimers and liability</h2>
          <p>
            The website is provided as is and as available. To the fullest extent permitted by law,
            GCG disclaims implied warranties and is not liable for indirect, incidental,
            consequential, special or punitive damages, or for lost profit, arising from use of the
            public website. Nothing in these terms limits liability that cannot legally be limited.
          </p>

          <h2>Changes</h2>
          <p>
            We may update these terms from time to time. The date at the top shows when the current
            version took effect.
          </p>

          <h2>Contact</h2>
          <p>
            Questions about these terms: <a href={mailto('Website terms')}>{CONTACT.email}</a>.
          </p>
        </div>
      </Section>
    </>
  )
}
