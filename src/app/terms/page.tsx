import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "PromptChanic Terms of Use covering the Phase 1 waitlist, acceptable use, AI disclaimers, and third-party AI tool shortcut notices.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="glow-border bg-card-gradient rounded-2xl p-6 sm:p-10">
        <header className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Logo variant="lg" />
            <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              Terms of Use
            </h1>
            <p className="text-sm text-text-secondary">
              Effective Date: [EFFECTIVE_DATE] • Operator: [COMPANY_NAME] • Jurisdiction:{" "}
              [GOVERNING_JURISDICTION]
            </p>
          </div>
          <Link
            href="/privacy"
            className="text-sm font-medium text-accent-light underline underline-offset-4"
          >
            Read Privacy Policy
          </Link>
        </header>

        <div className="space-y-8 text-sm leading-relaxed text-text-secondary sm:text-base">
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-primary">
              1. Scope of These Terms (Phase 1 Waitlist vs. Phase 2 Platform)
            </h2>
            <p>
              These Terms of Use govern your access to and use of the PromptChanic website and
              early-access waitlist operated by [COMPANY_NAME] (&quot;PromptChanic&quot;,
              &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;). Phase 1 covers landing pages,
              product feature previews, waitlist signup, email confirmation, and
              unsubscribe pages. Phase 2 terms below describe planned rules for user accounts, the
              Prompt Enhancer, Prompt Library, Prompt Skills Arena, and AI Tool Shortcuts Hub once
              launched.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-primary">
              2. Eligibility &amp; Account Terms (Phase 2 Launch)
            </h2>
            <p>
              You must be at least 18 years old (or the age of legal majority in your jurisdiction,
              and never under applicable digital consent age) to join the waitlist or create a
              Phase 2 account. When Phase 2 launches, you may register via email/password or
              supported third-party sign-in and are responsible for safeguarding your credentials and
              respecting daily usage quotas.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-primary">3. Acceptable Use</h2>
            <p>You agree not to:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Use bots, automated scrapers, or scripts to submit fake waitlist entries or harvest
                prompts or shortcuts in bulk.
              </li>
              <li>Attempt to bypass rate limits, quotas, authentication, or security controls.</li>
              <li>
                Submit prompt-injection attacks or gibberish spam to manipulate Prompt Skills Arena
                scoring when Phase 2 launches.
              </li>
              <li>
                Use PromptChanic to create or distribute jailbreaks, safety bypasses, malware, or
                unlawful content.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-primary">
              4. AI-Generated Content Disclaimers (Phase 2)
            </h2>
            <p>
              Future Prompt Enhancer outputs and Arena rubric evaluations rely on automated AI
              models that may produce errors or incomplete results. You remain solely responsible
              for verifying any prompt output before using it in production, legal, financial, or
              technical work.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-primary">
              5. AI Tool Shortcuts Hub Disclaimers, Non-Affiliation &amp; Trademarks
            </h2>
            <p>
              Third-party AI tools update frequently. Shortcuts, modes, commands, and workflows
              referenced in the upcoming AI Tool Shortcuts Hub are third-party informational
              summaries that may change, move behind paid tiers, or stop working without notice.
            </p>
            <p>
              <strong className="text-text-primary">No Affiliation or Endorsement:</strong> Prompt
              Guru and [COMPANY_NAME] are independent and are not affiliated with, sponsored by, or
              endorsed by OpenAI, Anthropic, Google, Midjourney, Perplexity, Cursor, GitHub,
              Microsoft, Ideogram, or any other AI company mentioned on this site.
            </p>
            <p>
              <strong className="text-text-primary">Trademark Acknowledgment:</strong> All
              third-party product and company names appear in plain text strictly for descriptive
              identification and remain the trademarks of their respective owners.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-primary">
              6. User-Submitted Prompts &amp; Library Attribution
            </h2>
            <p>
              When Phase 2 launches, you retain ownership of prompts you write and grant
              [COMPANY_NAME] a limited license solely to process, enhance, score, and store them in
              your account. Public Prompt Library items sourced under open licenses or explicit
              permission retain their stated license and attribution; copyright or attribution
              requests may be sent to [CONTACT_EMAIL].
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-primary">
              7. Limitation of Liability, Termination &amp; Governing Law
            </h2>
            <p>
              To the maximum extent permitted by law in [GOVERNING_JURISDICTION], PromptChanic is
              provided &quot;as is&quot; without warranties of any kind, and [COMPANY_NAME] is not
              liable for indirect or consequential damages. You may unsubscribe or terminate your
              relationship anytime. These Terms are governed by the laws of [GOVERNING_JURISDICTION].
            </p>
          </section>

          <section className="space-y-2 border-t border-border pt-6">
            <h2 className="text-lg font-semibold text-text-primary">8. Contact</h2>
            <p>
              [COMPANY_NAME], [COMPANY_ADDRESS] • Legal &amp; Support: [CONTACT_EMAIL]
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
