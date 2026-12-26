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
  title: "Privacy Policy",
  description:
    "How The New Year Gift collects, stores, protects, and handles gift messages, uploaded media, private recipient links, passcodes, and cookies.",
};

const PRIVACY_TOC: readonly LegalTocItem[] = [
  { id: "information-you-provide", label: "1. Information You Provide" },
  { id: "uploaded-media", label: "2. Photos, GIFs & Videos" },
  { id: "links-passcodes", label: "3. Private Links & Passcodes" },
  { id: "cookies-logs", label: "4. Cookies & Access Logs" },
  { id: "storage-infrastructure", label: "5. Storage & Infrastructure" },
  { id: "retention-deletion", label: "6. Retention, Expiry & Deletion" },
  { id: "security", label: "7. Security Practices" },
  { id: "contact-privacy", label: "8. Privacy Inquiries" },
];

export default function PrivacyPage() {
  const legal = getLegalConfig();

  return (
    <LegalPageShell
      eyebrow="Legal & Trust"
      title="Privacy Policy"
      subtitle="A plain-language overview of how The New Year Gift currently handles gift content, uploaded media, private links, passcodes, and technical logs."
      lastUpdated={legal.lastUpdated}
      draftNotice="This policy accurately describes The New Year Gift's current technical behavior as of the date above, but it has not yet been reviewed by qualified legal counsel. Operator identity, jurisdiction, final retention periods, and a verified support contact must be confirmed before broad public launch."
      toc={PRIVACY_TOC}
    >
      <LegalSection id="information-you-provide" title="1. Information You Provide">
        <p>
          The New Year Gift is designed to work without requiring senders or
          recipients to create an account. When you build and publish a digital
          gift, we store the information you choose to enter, including:
        </p>
        <ul className="list-disc space-y-1.5 pl-6">
          <li>Recipient name, sender display name, greeting, and occasion.</li>
          <li>Message title, personal letter, closing dedication, and keepsake notes (such as Tree of Appreciation ornaments or New Year Wish Jar scrolls).</li>
          <li>Visual theme, template selections, music preference, and reveal settings.</li>
          <li>Optional gift expiry date, scheduled reveal date/time, and privacy toggles (replay, download, reshare preferences).</li>
          <li>New Year 2027 features you choose to use: public Wish Wall entries (signed or anonymous, kept separate from private gifts), Memory Capsules (with optional scheduled unlock), Resolution Boards (shared via private link), and Group Celebration Room messages.</li>
        </ul>
      </LegalSection>

      <LegalSection id="uploaded-media" title="2. Photos, GIFs & Videos">
        <p>
          If you upload photographs, Photo Studio exports, animated GIFs, or
          short video greetings, The New Year Gift stores those files in private
          S3-compatible object storage and saves metadata (object key, MIME type,
          file size, media kind, and optional original filename truncated to 200
          characters) in PostgreSQL.
        </p>
        <p>
          Files are validated for supported formats using binary file signatures
          before being saved. Do not upload sensitive government documents,
          financial credentials, or media you do not have permission to share.
        </p>
      </LegalSection>

      <LegalSection id="links-passcodes" title="3. Private Links & Passcodes">
        <p>
          Each published gift receives a randomly generated 128-bit URL slug
          (<code>/g/&lt;slug&gt;</code>) and sends{" "}
          <code>X-Robots-Tag: noindex, nofollow</code> headers along with{" "}
          <code>robots.txt</code> rules to discourage search-engine indexing.
        </p>
        <p>
          <strong>Important:</strong> Unprotected gift links are accessible to
          anyone who possesses the exact URL. When you enable a passcode, we
          hash it using <code>scrypt</code> with a unique random salt — we never
          store plain-text passcodes. Before a locked gift is unlocked, only
          basic teaser metadata (recipient name, sender name, occasion, theme,
          and template) is displayed.
        </p>
        <p>
          Sender edit/delete authorization uses a separate 256-bit edit token
          whose SHA-256 hash is stored in the database. The New Year Gift does{" "}
          <strong>not</strong> currently provide end-to-end encryption; gift
          content is stored so our servers can render it for authorized
          recipients.
        </p>
      </LegalSection>

      <LegalSection id="cookies-logs" title="4. Cookies & Technical Access Logs">
        <p>
          We use essential, strictly necessary cookies only — specifically an{" "}
          <code>HttpOnly</code>, <code>SameSite=Lax</code> signed cookie (
          <code>ff_unlock_&lt;slug&gt;</code>, valid for 24 hours,{" "}
          <code>Secure</code> in production) to remember that a recipient has
          unlocked a passcode-protected gift. We do not use third-party
          advertising or cross-site tracking cookies.
        </p>
        <p>
          To protect the service and support delivery feedback, the application
          records gift-level events in <code>gift_access_logs</code> (event type
          such as <code>viewed</code>, <code>unlocked</code>, or{" "}
          <code>passcode_failed</code>, and timestamp) and uses request IP
          headers in memory for temporary rate limiting. Hosting and database
          providers also maintain standard operational request logs.
        </p>
      </LegalSection>

      <LegalSection id="storage-infrastructure" title="5. Storage & Infrastructure Providers">
        <p>
          The New Year Gift relies on the following infrastructure providers to
          operate:
        </p>
        <ul className="list-disc space-y-1.5 pl-6">
          <li>
            <strong>Vercel</strong> — web application hosting, serverless API
            execution, and edge delivery.
          </li>
          <li>
            <strong>Neon</strong> — managed PostgreSQL database and private
            S3-compatible object storage hosted in AWS Singapore (
            <code>ap-southeast-1</code>).
          </li>
        </ul>
        <p>
          Operator / data controller:{" "}
          {legal.operatorName ? (
            <strong className="text-snow-white">{legal.operatorName}</strong>
          ) : (
            <OwnerConfigNote label="Legal operator / entity name" />
          )}
        </p>
      </LegalSection>

      <LegalSection id="retention-deletion" title="6. Retention, Expiry & Deletion">
        <p>
          <strong>Published gifts:</strong> Stored until the sender deletes the
          gift using the edit token, or until an operator removes it.
        </p>
        <p>
          <strong>Expired gifts:</strong> Once a gift&apos;s expiry date passes,
          the recipient view and media endpoints block access (returning expired
          status). However, The New Year Gift does <strong>not</strong> currently
          run an automated background deletion job for expired gifts or
          abandoned draft uploads.
        </p>
        <p>
          <strong>Scheduled gifts:</strong> Stored privately in the database and
          hidden from recipient rendering and media endpoints until the
          configured reveal timestamp arrives.
        </p>
        <p>
          <strong>Sender deletion:</strong> Deleting a gift with a valid edit
          token removes the gift database records and attempts best-effort
          deletion of linked objects in storage.
        </p>
        <p>
          Final automated retention period:{" "}
          <OwnerConfigNote label="Approved draft & expired-gift retention period" />
        </p>
      </LegalSection>

      <LegalSection id="security" title="7. Security Practices">
        <p>
          We apply industry-standard safeguards including HTTPS/HSTS, strict
          Content Security Policy headers, <code>scrypt</code> passcode hashing,
          HMAC-signed unlock cookies, binary magic-byte upload checks,
          parameterized database queries, and strict separation between Preview
          and Production environments. No online service can guarantee absolute
          security, so please share private links and passcodes thoughtfully.
        </p>
      </LegalSection>

      <LegalSection id="contact-privacy" title="8. Privacy Inquiries">
        <p>
          For privacy questions, data-removal assistance, or concerns regarding
          a shared gift, visit our{" "}
          <Link
            href="/contact"
            className="text-champagne-gold underline underline-offset-4 hover:text-snow-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
          >
            Contact &amp; Support page
          </Link>
          .
        </p>
        <p>
          Privacy contact email:{" "}
          {legal.supportEmail ? (
            <a
              href={`mailto:${legal.supportEmail}`}
              className="text-champagne-gold underline underline-offset-4 hover:text-snow-white"
            >
              {legal.supportEmail}
            </a>
          ) : (
            <OwnerConfigNote label="Verified privacy/support email" />
          )}
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}
