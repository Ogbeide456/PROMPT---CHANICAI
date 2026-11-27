import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-secondary">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-3">
            <Logo variant="md" />
            <p className="text-sm leading-relaxed text-text-secondary">
              Write clearer prompts, master proven frameworks, practice with scored feedback, and
              use verified AI shortcuts in one focused workspace.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-text-primary">
                Product
              </h2>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li>
                  <Link href="/#pillars" className="transition-colors hover:text-accent-light">
                    Pillars
                  </Link>
                </li>
                <li>
                  <Link href="/#frameworks" className="transition-colors hover:text-accent-light">
                    Frameworks
                  </Link>
                </li>
                <li>
                  <Link href="/#tour" className="transition-colors hover:text-accent-light">
                    Feature Tour
                  </Link>
                </li>
                <li>
                  <Link href="/#previews" className="transition-colors hover:text-accent-light">
                    Previews
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-text-primary">
                Legal &amp; Email
              </h2>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li>
                  <Link href="/terms" className="transition-colors hover:text-accent-light">
                    Terms of Use
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="transition-colors hover:text-accent-light">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/unsubscribe" className="transition-colors hover:text-accent-light">
                    Unsubscribe
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-xs text-text-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} PromptChanic. Early Access Waitlist.</p>
          <p>
            Independent product. Not affiliated with or endorsed by any third-party AI app or
            company.
          </p>
        </div>
      </div>
    </footer>
  );
}
