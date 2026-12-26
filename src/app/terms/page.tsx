import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalPageShell,
  LegalSection,
  OwnerConfigNote,
  type LegalTocItem,
} from "@/components/legal/LegalPageShell";
import { getLegalConfig } from "@/lib/legal/config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Draft Terms of Service for using The New Year Gift to create, customize, and share personalized digital gifts.",
};

const TERMS_TOC: readonly LegalTocItem[] = [
  { id: "using-service", label: "1. Using The New Year Gift" },
  { id: "your-content", label: "2. Your Content & Rights" },
  { id: "prohibited-use", label: "3. Prohibited Content & Abuse" },
  { id: "links-passcodes", label: "4. Gift Links & Passcodes" },
  { id: "uploads-availability", label: "5. Upload Limits & Availability" },
  { id: "account-free", label: "6. Account-Free Access & Deletion" },
  { id: "third-party", label: "7. Intellectual Property & Infrastructure" },
  { id: "governing-law", label: "8. Operator & Contact" },
];

export default function TermsPage() {
  const legal = getLegalConfig();

  return (
    <LegalPageShell
      eyebrow="Legal & Trust"
      title="Terms of Service"
      subtitle="Clear ground rules for creating, sharing, and viewing personalized digital gifts on The New Year Gift."
      lastUpdated={legal.lastUpdated}
      draftNotice="These Terms of Service are a draft pending review by qualified legal counsel. Legal entity details, governing law, jurisdiction, and formal liability language require owner confirmation before broad public launch."
      toc={TERMS_TOC}
    >
      <LegalSection id="using-service" title="1. Using The New Year Gift">
        <p>
          The New Year Gift allows you to create and share personalized digital
          keepsakes — including letters, photo galleries, Photo Studio exports,
          short GIFs or videos, Trees of Appreciation, and New Year Wish Jars —
          without requiring an account. By using the service, you agree to use
          it lawfully and respectfully.
        </p>
      </LegalSection>

      <LegalSection id="your-content" title="2. Your Content & Rights">
        <p>
          You retain ownership of the messages, photos, GIFs, and videos you
          create or upload. To operate the service, you grant The New Year Gift a
          limited, non-exclusive license to store, process, and display your
          submitted content solely to deliver your gift to intended recipients.
        </p>
        <p>
          You are responsible for confirming that you have the necessary rights
          and permissions for any photographs, video recordings, messages, or
          audio you upload or share.
        </p>
      </LegalSection>

      <LegalSection id="prohibited-use" title="3. Prohibited Content & Abuse">
        <p>You agree not to use The New Year Gift to upload, store, or share:</p>
        <ul className="list-disc space-y-1.5 pl-6">
          <li>Illegal, harassing, defamatory, hateful, or threatening material.</li>
          <li>Sexually explicit or exploitative content, especially involving minors.</li>
          <li>Malware, executable payloads disguised as media, or attempts to bypass security controls or rate limits.</li>
          <li>Content that infringes another person&apos;s copyright, privacy, or publicity rights.</li>
        </ul>
        <p>
          We reserve the right to restrict access to or remove gifts and media
          that violate these terms or pose a security or legal risk.
        </p>
      </LegalSection>

      <LegalSection id="links-passcodes" title="4. Gift Links & Passcodes">
        <p>
          You are responsible for how you distribute your private gift link and
          any optional passcode. Anyone with an unprotected gift link can view
          that gift. If you share a passcode-protected link, store your passcode
          and sender edit token securely — because The New Year Gift hashes
          passcodes and edit tokens, we cannot recover lost values.
        </p>
      </LegalSection>

      <LegalSection id="uploads-availability" title="5. Upload Limits, Scheduling & Availability">
        <p>
          The New Year Gift enforces file-type and file-size limits (up to 10 MB
          for standard photos, 12 MB for Photo Studio exports, 15 MB for GIFs,
          and up to 50 MB in app validation for videos). On serverless hosting,
          very large video uploads may be constrained until direct-to-storage
          uploads are enabled.
        </p>
        <p>
          Scheduled reveal times and expiration dates are enforced when a
          recipient requests a gift or media file. Service availability may be
          affected by maintenance, third-party hosting outages, or updates.
        </p>
      </LegalSection>

      <LegalSection id="account-free" title="6. Account-Free Service & Deletion">
        <p>
          Because The New Year Gift does not require accounts, gift modification
          and deletion rely on the sender edit token generated at publication.
          Treat your edit token like a password. Automated cleanup of expired
          gifts or abandoned drafts is not yet active; see our{" "}
          <Link
            href="/privacy"
            className="text-champagne-gold underline underline-offset-4 hover:text-snow-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
          >
            Privacy Policy
          </Link>{" "}
          for current retention behavior.
        </p>
      </LegalSection>

      <LegalSection id="third-party" title="7. Intellectual Property & Third-Party Infrastructure">
        <p>
          The New Year Gift&apos;s interface, editorial styling, code, and
          original festive assets belong to The New Year Gift. Infrastructure is
          provided by third-party cloud platforms (Vercel and Neon). There are
          no paid subscriptions, payment processing, or refund policies active
          on the service at this time.
        </p>
      </LegalSection>

      <LegalSection id="governing-law" title="8. Operator, Jurisdiction & Contact">
        <p>
          Service operator:{" "}
          {legal.operatorName ? (
            <strong className="text-snow-white">{legal.operatorName}</strong>
          ) : (
            <OwnerConfigNote label="Legal entity / operator name & address" />
          )}
        </p>
        <p>
          Governing law &amp; jurisdiction:{" "}
          {legal.jurisdiction ? (
            <strong className="text-snow-white">{legal.jurisdiction}</strong>
          ) : (
            <OwnerConfigNote label="Governing law & jurisdiction" />
          )}
        </p>
        <p>
          Formal limitation-of-liability and indemnity clauses:{" "}
          <OwnerConfigNote label="Attorney-reviewed liability language" />
        </p>
        <p>
          For questions or abuse reports, visit{" "}
          <Link
            href="/contact"
            className="text-champagne-gold underline underline-offset-4 hover:text-snow-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
          >
            Contact &amp; Support
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}
