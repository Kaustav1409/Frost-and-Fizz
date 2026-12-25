/**
 * Single source of truth for Legal & Trust metadata.
 * Leave unconfigured values as `null` until the owner provides approved
 * contact details and legal entity information — never invent emails or addresses.
 */
export interface LegalConfig {
  lastUpdated: string;
  operatorName: string | null;
  jurisdiction: string | null;
  supportEmail: string | null;
  abuseEmail: string | null;
}

function readOptionalPublicValue(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : null;
}

export function getLegalConfig(): LegalConfig {
  return {
    lastUpdated: "December 25, 2026",
    operatorName: readOptionalPublicValue(process.env.NEXT_PUBLIC_LEGAL_OPERATOR_NAME),
    jurisdiction: readOptionalPublicValue(process.env.NEXT_PUBLIC_LEGAL_JURISDICTION),
    supportEmail: readOptionalPublicValue(process.env.NEXT_PUBLIC_SUPPORT_EMAIL),
    abuseEmail: readOptionalPublicValue(process.env.NEXT_PUBLIC_ABUSE_EMAIL),
  };
}
