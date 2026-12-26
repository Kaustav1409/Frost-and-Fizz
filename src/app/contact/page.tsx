import type { Metadata } from "next";
import { Mail, ShieldAlert } from "lucide-react";
import {
  LegalPageShell,
  LegalSection,
  OwnerConfigNote,
} from "@/components/legal/LegalPageShell";
import { getLegalConfig } from "@/lib/legal/config";

export const metadata: Metadata = {
  title: "Contact & Support",
  description:
    "How to reach The New Year Gift for support questions, privacy inquiries, or abuse reports.",
};

export default function ContactPage() {
  const legal = getLegalConfig();

  return (
    <LegalPageShell
      eyebrow="Support & Safety"
      title="Contact & Support"
      subtitle="Need help with a digital gift, privacy request, or content-safety report? Here is how The New Year Gift contact channels are configured."
      lastUpdated={legal.lastUpdated}
      draftNotice="We do not display an unverified email address or a non-functional contact form. Configure the public support and abuse email addresses in deployment settings before opening The New Year Gift to broad public traffic."
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section
          aria-labelledby="support-heading"
          className="rounded-2xl border border-champagne-gold/25 bg-deep-evergreen/45 p-6"
        >
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-champagne-gold/30 bg-midnight-forest">
            <Mail className="h-5 w-5 text-champagne-gold" aria-hidden="true" />
          </div>
          <h2
            id="support-heading"
            className="font-serif text-2xl font-semibold text-snow-white"
          >
            General Support &amp; Privacy
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-warm-ivory/80">
            Questions about creating a gift, viewing a keepsake, or requesting
            assistance with a privacy inquiry.
          </p>
          <div className="mt-4">
            {legal.supportEmail ? (
              <a
                href={`mailto:${legal.supportEmail}`}
                className="inline-flex items-center gap-2 rounded-full border border-champagne-gold/50 bg-champagne-gold/10 px-4 py-2 text-sm font-medium text-champagne-gold transition-colors hover:bg-champagne-gold hover:text-midnight-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
              >
                {legal.supportEmail}
              </a>
            ) : (
              <OwnerConfigNote label="NEXT_PUBLIC_SUPPORT_EMAIL" />
            )}
          </div>
        </section>

        <section
          aria-labelledby="abuse-heading"
          className="rounded-2xl border border-champagne-gold/25 bg-deep-evergreen/45 p-6"
        >
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-champagne-gold/30 bg-velvet-burgundy/40">
            <ShieldAlert
              className="h-5 w-5 text-champagne-gold"
              aria-hidden="true"
            />
          </div>
          <h2
            id="abuse-heading"
            className="font-serif text-2xl font-semibold text-snow-white"
          >
            Abuse &amp; Safety Reports
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-warm-ivory/80">
            Report harmful, illegal, harassing, or unauthorized content shared
            via a The New Year Gift link. Please include the exact gift URL
            if available.
          </p>
          <div className="mt-4">
            {legal.abuseEmail ? (
              <a
                href={`mailto:${legal.abuseEmail}`}
                className="inline-flex items-center gap-2 rounded-full border border-champagne-gold/50 bg-champagne-gold/10 px-4 py-2 text-sm font-medium text-champagne-gold transition-colors hover:bg-champagne-gold hover:text-midnight-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
              >
                {legal.abuseEmail}
              </a>
            ) : (
              <OwnerConfigNote label="NEXT_PUBLIC_ABUSE_EMAIL" />
            )}
          </div>
        </section>
      </div>

      <LegalSection id="no-fake-form" title="Why There Is No Web Form Yet">
        <p>
          The New Year Gift intentionally does not display an embedded message
          form until a verified mail-delivery or support-ticket backend is
          connected. That way, no message you try to send is ever silently
          discarded.
        </p>
      </LegalSection>

      <LegalSection id="operator-info" title="Operator Details">
        <p>
          Operator:{" "}
          {legal.operatorName ? (
            <strong className="text-snow-white">{legal.operatorName}</strong>
          ) : (
            <OwnerConfigNote label="NEXT_PUBLIC_LEGAL_OPERATOR_NAME" />
          )}
        </p>
        <p>
          Jurisdiction:{" "}
          {legal.jurisdiction ? (
            <strong className="text-snow-white">{legal.jurisdiction}</strong>
          ) : (
            <OwnerConfigNote label="NEXT_PUBLIC_LEGAL_JURISDICTION" />
          )}
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}
