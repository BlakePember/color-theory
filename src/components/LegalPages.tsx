import { ArrowLeft, FileText, Lock, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface LegalPageProps {
  onBackToApp: () => void;
  onNavigateLegal: (page: 'privacy' | 'terms') => void;
}

const LAST_UPDATED = 'December 2026';

function LegalShell({
  eyebrow,
  title,
  subtitle,
  icon: Icon,
  onBackToApp,
  otherLinkLabel,
  onClickOtherLink,
  testId,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: typeof ShieldCheck;
  onBackToApp: () => void;
  otherLinkLabel: string;
  onClickOtherLink: () => void;
  testId: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-testid={testId}
      className="flex min-h-screen flex-col bg-[#F5F4F0] text-[#1A1A19]"
    >
      <header className="sticky top-0 z-30 border-b border-[#DCDAD1] bg-[#F5F4F0]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onBackToApp}
            className="inline-flex items-center gap-2 rounded-full border border-[#DCDAD1] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to App</span>
          </button>

          <button
            type="button"
            onClick={onBackToApp}
            className="flex items-center gap-2.5 text-left"
          >
            <BrandLogo className="h-7 w-7 shrink-0" />
            <span className="font-serif text-lg text-[#1A1A19]">
              Men&apos;s Style Blueprint
            </span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="border-b border-[#E2E0D8] pb-6">
          <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7A7770]">
            <Icon className="h-3.5 w-3.5" />
            <span>{eyebrow}</span>
          </p>
          <h1 className="mt-1.5 font-serif text-3xl leading-tight text-[#1A1A19] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5E5C56]">
            {subtitle}
          </p>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-[#8A8780]">
            Last Updated: {LAST_UPDATED}
          </p>
        </div>

        <div className="mt-7 space-y-5">{children}</div>
      </main>

      <footer className="border-t border-[#DCDAD1] bg-[#F5F4F0] py-6">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 px-4 text-xs text-[#75726B] sm:flex-row sm:px-6">
          <span>Men&apos;s Style Blueprint — Color, Layering &amp; Fits for Men</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onClickOtherLink}
              className="underline decoration-[#C8C4B9] underline-offset-4 transition hover:text-[#1A1A19]"
            >
              {otherLinkLabel}
            </button>
            <button
              type="button"
              onClick={onBackToApp}
              className="underline decoration-[#C8C4B9] underline-offset-4 transition hover:text-[#1A1A19]"
            >
              Return to Sandbox
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PrivacyPolicyPage({
  onBackToApp,
  onNavigateLegal,
}: LegalPageProps) {
  return (
    <LegalShell
      testId="privacy-policy-page"
      eyebrow="Legal & Data Transparency"
      title="Privacy Policy"
      subtitle="Men's Style Blueprint is built local-first. You can use every styling tool offline in your browser without an account—and when you choose to enable Google Sign-In, your wardrobe data stays strictly private to you."
      icon={ShieldCheck}
      onBackToApp={onBackToApp}
      otherLinkLabel="Terms of Service"
      onClickOtherLink={() => onNavigateLegal('terms')}
    >
      {/* Quick Highlight Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#C9D8C5] bg-[#F3F8F2] p-4 text-xs leading-relaxed text-[#28472D]">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#2F4D34]" />
        <div>
          <strong className="font-semibold text-[#1A1A19]">
            Plain-English Summary:
          </strong>{' '}
          Local browser storage by default. Optional Google Sign-In via Supabase
          stores only your basic profile and wardrobe state under strict Row Level
          Security. Zero data selling, zero third-party ad tracking.
        </div>
      </div>

      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-xl text-[#1A1A19]">
          1. Local-First by Default (Signed-Out Mode)
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#464540]">
          By default, Men&apos;s Style Blueprint runs entirely inside your web
          browser using <code className="rounded bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-xs">localStorage</code>.
          Your saved outfits, My Closet inventory, uploaded garment thumbnails,
          trip packing plans, quiz progress, and Personalize settings never leave
          your device unless you explicitly choose to sign in.
        </p>
      </section>

      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-xl text-[#1A1A19]">
          2. Optional Google Sign-In &amp; Cloud Sync
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#464540]">
          If you choose to sign in with Google to sync across devices, authentication
          and encrypted database hosting are provided by Supabase. We store only:
        </p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#464540]">
          <li>
            <strong>Google Account Basics:</strong> Your email address, display
            name, and profile avatar URL returned by Google OAuth solely to identify
            your account in the header menu.
          </li>
          <li>
            <strong>Your Wardrobe State:</strong> Saved outfits, My Closet items
            (including optional compressed garment thumbnails and retailer links you
            add), Trip Packing Planner schedules, Personalize/Mannequin profile
            preferences, custom saved colors, and quiz stats.
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-xl text-[#1A1A19]">
          3. Data Security &amp; Row Level Security (RLS)
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#464540]">
          Synced wardrobe records and private uploaded closet thumbnails are
          protected in Supabase using strict PostgreSQL Row Level Security (RLS)
          policies scoped to your authenticated user ID. Other users cannot view,
          search, or modify your wardrobe data. Shareable outfit links (
          <code className="rounded bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-xs">?fit=...</code>
          ) encode only the single outfit you choose to share directly inside the URL.
        </p>
      </section>

      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-xl text-[#1A1A19]">
          4. No Data Selling or Third-Party Advertising
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#464540]">
          We do <strong>not</strong> sell, rent, or trade your personal information
          or wardrobe preferences to third parties, data brokers, or advertising
          networks. We do not run behavioral ad trackers across the site.
        </p>
      </section>

      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-xl text-[#1A1A19]">
          5. Your Controls: Export, Sign Out &amp; Deletion
        </h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#464540]">
          <li>
            <strong>Export Anytime:</strong> Signed-in users can download a complete
            portable <code className="rounded bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-xs">.json</code>{' '}
            backup of their wardrobe state directly from the Account Menu.
          </li>
          <li>
            <strong>Local Deletion:</strong> Clear your browser&apos;s site data for{' '}
            <code className="rounded bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-xs">fashion.blakepember.net</code>{' '}
            at any time to remove local storage.
          </li>
          <li>
            <strong>Cloud Account &amp; Data Deletion:</strong> You may delete your
            synced cloud items inside the app or request permanent removal of your
            account and all associated cloud records via the contact link on{' '}
            <a
              href="https://blakepember.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#1A1A19] underline underline-offset-2"
            >
              blakepember.net
            </a>
            .
          </li>
        </ul>
      </section>
    </LegalShell>
  );
}

export function TermsOfServicePage({
  onBackToApp,
  onNavigateLegal,
}: LegalPageProps) {
  return (
    <LegalShell
      testId="terms-of-service-page"
      eyebrow="Legal & Usage Guidelines"
      title="Terms of Service"
      subtitle="Simple, plain-English terms governing your use of Men's Style Blueprint and optional cloud sync."
      icon={FileText}
      onBackToApp={onBackToApp}
      otherLinkLabel="Privacy Policy"
      onClickOtherLink={() => onNavigateLegal('privacy')}
    >
      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-xl text-[#1A1A19]">
          1. Educational &amp; Personal Wardrobe Use (&ldquo;As Is&rdquo;)
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#464540]">
          Men&apos;s Style Blueprint is provided <strong>&ldquo;as is&rdquo;</strong>{' '}
          and <strong>&ldquo;as available&rdquo;</strong> for personal style
          education, color-matching practice, and wardrobe organization. While we
          strive for accurate fabric care, sizing, and tailoring guidance, we make no
          warranties regarding uninterrupted availability or garment outcomes—always
          verify manufacturer care labels before washing, ironing, or altering clothing.
        </p>
      </section>

      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-xl text-[#1A1A19]">
          2. Ownership of Your Content
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#464540]">
          You retain full ownership of all outfits, closet entries, custom shades,
          trip packing plans, and garment photos you add or upload. If you opt into
          cloud sync, you grant us only the limited technical permission necessary
          to store, synchronize, and display your own data back to you across your
          signed-in devices.
        </p>
      </section>

      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-xl text-[#1A1A19]">
          3. Acceptable Use
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#464540]">
          When using Men&apos;s Style Blueprint (including optional cloud sync), you
          agree not to:
        </p>
        <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#464540]">
          <li>
            Upload unlawful, infringing, abusive, or non-wardrobe harmful media to
            cloud storage.
          </li>
          <li>
            Attempt to bypass authentication, Row Level Security rules, or probe or
            disrupt the hosting infrastructure.
          </li>
          <li>
            Abuse automated requests or cloud storage quotas beyond normal personal
            wardrobe usage.
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-xl text-[#1A1A19]">
          4. Third-Party Services &amp; External Store Links
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#464540]">
          Optional sign-in and synchronization rely on Google OAuth and Supabase. Any
          external retailer links you save inside My Closet point to third-party
          websites outside our control. We are not responsible for third-party site
          availability, pricing, or privacy practices.
        </p>
      </section>

      <section className="rounded-2xl border border-[#E2E0D8] bg-white p-5 sm:p-6">
        <h2 className="font-serif text-xl text-[#1A1A19]">
          5. Updates &amp; Contact
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#464540]">
          We may update these Terms or the Privacy Policy periodically as new
          features are added. Continued use of the application after updates take
          effect constitutes acceptance of the revised terms. Questions or data
          requests can be submitted via{' '}
          <a
            href="https://blakepember.net/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#1A1A19] underline underline-offset-2"
          >
            blakepember.net
          </a>
          .
        </p>
      </section>
    </LegalShell>
  );
}
