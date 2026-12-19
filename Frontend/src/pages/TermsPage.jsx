import { useEffect, useRef } from 'react'
import { FiArrowLeft } from 'react-icons/fi'

export default function TermsPage() {
  const heading = useRef(null)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Terms and Conditions | PrepAI'
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current.focus({ preventScroll: true })

    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto max-w-4xl px-5 py-5 sm:px-8">
          <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-300 underline-offset-4 hover:text-white hover:underline">
            <FiArrowLeft aria-hidden="true" />
            Back to PrepAI
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 pb-16 sm:px-8">
        <div className="border-b border-white/10 py-10 sm:py-14">
          <h1 ref={heading} tabIndex={-1} className="font-heading text-4xl font-bold tracking-tight focus:outline-none sm:text-5xl">
            Terms and Conditions
          </h1>
          <p className="mt-4 max-w-[68ch] leading-relaxed text-neutral-300">
            These terms govern your use of PrepAI, a service for personal interview practice, timed tests, and AI-assisted study.
          </p>
        </div>

        <article className="max-w-[68ch] space-y-8 pt-8 leading-relaxed text-neutral-300 [&_h2]:mb-2 [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white [&_a]:text-white [&_a]:underline [&_a]:underline-offset-4">
          <section>
            <h2>Accounts and eligibility</h2>
            <p>
              You must be legally able to agree to these terms to use PrepAI. Provide accurate account information, protect your sign-in credentials, and contact us if you suspect unauthorized access.
            </p>
          </section>

          <section>
            <h2>AI-generated materials and scores</h2>
            <p>
              PrepAI uses artificial intelligence to generate practice questions, sample answers, and explanations, and to score and provide feedback on written answers. AI outputs can be inaccurate, incomplete, outdated, or biased. Verify answers and code against trusted sources before relying on them. Practice scores are for learning only. Using PrepAI gives no guarantee of interview performance, a job offer, or any other employment outcome.
            </p>
          </section>

          <section>
            <h2>Practice data and third-party processing</h2>
            <p>
              When you use AI features, PrepAI sends relevant practice inputs to GroqCloud to generate materials or evaluate your answers. Those inputs can include your target role, experience level, study topics, question context, and written test answers. PrepAI stores saved practice sessions, test submissions, scores, and feedback so you can review your history. Keep passwords, API keys, confidential interview materials, proprietary code, and sensitive personal information out of practice inputs.
            </p>
            <p className="mt-3">
              See <a href="https://console.groq.com/docs/your-data">GroqCloud’s data handling documentation</a> for information about the provider’s processing and retention.
            </p>
          </section>

          <section>
            <h2>Your content and use of materials</h2>
            <p>
              You retain the rights you hold in the content you submit. Submit only material you have permission to use and share. You give PrepAI permission to store and process your submissions, including through its service providers, as needed to provide the features you use. You may use PrepAI’s practice materials for personal interview preparation, subject to any applicable third-party rights. AI outputs may resemble materials generated for other users.
            </p>
          </section>

          <section>
            <h2>Acceptable use</h2>
            <p>
              Use PrepAI lawfully and respect others’ rights. Do not use it to cheat on interviews or assessments, impersonate someone, harass others, distribute harmful content, bypass access controls, or disrupt the service. Do not use PrepAI scores or feedback to screen, rank, or make employment decisions about people.
            </p>
          </section>

          <section>
            <h2>Availability and access</h2>
            <p>
              Features may change or become temporarily unavailable. PrepAI may limit or suspend access when reasonably necessary to address misuse, protect the service or its users, or comply with the law. You may stop using PrepAI at any time.
            </p>
          </section>

          <section>
            <h2>Warranties and liability</h2>
            <p>
              To the extent permitted by applicable law, PrepAI provides the service as available, without warranties about uninterrupted access or the accuracy of practice materials or feedback. To the extent permitted by applicable law, PrepAI is not liable for indirect or consequential losses arising from use of the service. You retain all rights and remedies that applicable law protects from waiver.
            </p>
          </section>

          <section>
            <h2>Changes and contact</h2>
            <p>
              PrepAI may update these terms as the service or legal requirements change. Updated terms will appear on this page. For questions about these terms, use the contact information in the <a href="https://github.com/arya1411/AI-Interview-Preparation#-contact">PrepAI project README</a>. Keep account details and practice answers out of public messages.
            </p>
          </section>
        </article>
      </main>
    </div>
  )
}
