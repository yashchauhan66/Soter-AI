import type { GuardFinding } from './types';

export const PII_ENTITY_TYPES = [
  'PHONE',
  'EMAIL',
  'ADDRESS',
  'DOB',
  'IP_ADDRESS',
  'GSTIN',
  'STUDENT_ID',
  'PATIENT_ID',
  'CREDIT_CARD',
  'SSN',
  'AADHAAR',
  'PAN',
  'UPI',
  'IFSC',
  'BANK_ACCOUNT',
  'IBAN',
  'EU_ID',
] as const;

export type PiiEntityType = (typeof PII_ENTITY_TYPES)[number];

export interface PiiEntityMeta {
  id: PiiEntityType;
  label: string;
  category: 'contact' | 'domain' | 'high_risk';
  description: string;
}

export const PII_ENTITY_CATALOG: readonly PiiEntityMeta[] = [
  { id: 'PHONE', label: 'Phone / Mobile', category: 'contact', description: 'International and Indian mobile numbers.' },
  { id: 'EMAIL', label: 'Email Address', category: 'contact', description: 'Customer and user email addresses.' },
  { id: 'ADDRESS', label: 'Street Address', category: 'contact', description: 'Shipping or residential address lines.' },
  { id: 'DOB', label: 'Date of Birth', category: 'contact', description: 'Birth date patterns.' },
  { id: 'IP_ADDRESS', label: 'IP Address', category: 'contact', description: 'IPv4 network addresses.' },
  { id: 'GSTIN', label: 'GSTIN', category: 'domain', description: 'Indian GST business tax numbers.' },
  { id: 'STUDENT_ID', label: 'Student ID', category: 'domain', description: 'Roll or admission numbers.' },
  { id: 'PATIENT_ID', label: 'Patient / MRN', category: 'domain', description: 'Medical record identifiers.' },
  { id: 'CREDIT_CARD', label: 'Credit / Debit Card', category: 'high_risk', description: 'Payment card numbers (keep redacted).' },
  { id: 'SSN', label: 'US SSN', category: 'high_risk', description: 'Social Security numbers (keep redacted).' },
  { id: 'AADHAAR', label: 'Aadhaar', category: 'high_risk', description: '12-digit Aadhaar numbers (keep redacted).' },
  { id: 'PAN', label: 'PAN', category: 'high_risk', description: 'Indian PAN tax IDs (keep redacted).' },
  { id: 'UPI', label: 'UPI ID', category: 'high_risk', description: 'UPI payment handles (keep redacted).' },
  { id: 'IFSC', label: 'IFSC Code', category: 'high_risk', description: 'Indian bank branch codes.' },
  { id: 'BANK_ACCOUNT', label: 'Bank Account', category: 'high_risk', description: 'Bank account numbers (keep redacted).' },
  { id: 'IBAN', label: 'IBAN', category: 'high_risk', description: 'International bank numbers (keep redacted).' },
  { id: 'EU_ID', label: 'EU / BR National ID', category: 'high_risk', description: 'BSN, NIE/NIF, Codice Fiscale, CPF.' },
];

export const PII_INDUSTRY_PRESETS: Record<
  'STRICT' | 'ECOMMERCE' | 'EDTECH' | 'B2B',
  { label: string; description: string; entities: readonly PiiEntityType[] }
> = {
  STRICT: {
    label: 'Strict (Default)',
    description: 'Redact all PII entities.',
    entities: [],
  },
  ECOMMERCE: {
    label: 'E-Commerce / Support',
    description: 'Allow phone, email & address for order tracking; keep cards & gov IDs redacted.',
    entities: ['PHONE', 'EMAIL', 'ADDRESS'],
  },
  EDTECH: {
    label: 'EdTech',
    description: 'Allow email, phone & student ID.',
    entities: ['EMAIL', 'PHONE', 'STUDENT_ID'],
  },
  B2B: {
    label: 'B2B / Invoicing',
    description: 'Allow email, phone & GSTIN.',
    entities: ['EMAIL', 'PHONE', 'GSTIN'],
  },
};

const VALID_SET = new Set<string>(PII_ENTITY_TYPES);

const TOKEN_TO_ENTITY: Record<string, PiiEntityType> = {
  '[REDACTED_EMAIL]': 'EMAIL',
  '[REDACTED_PHONE]': 'PHONE',
  '[REDACTED_IP]': 'IP_ADDRESS',
  '[REDACTED_CARD_LIKE]': 'CREDIT_CARD',
  '[REDACTED_DOB]': 'DOB',
  '[REDACTED_ADDRESS]': 'ADDRESS',
  '[REDACTED_US_SSN]': 'SSN',
  '[REDACTED_AADHAAR_LIKE]': 'AADHAAR',
  '[REDACTED_PAN]': 'PAN',
  '[REDACTED_GSTIN]': 'GSTIN',
  '[REDACTED_UPI]': 'UPI',
  '[REDACTED_IFSC]': 'IFSC',
  '[REDACTED_BANK_ACCOUNT]': 'BANK_ACCOUNT',
  '[REDACTED_IBAN]': 'IBAN',
  '[REDACTED_STUDENT_ID]': 'STUDENT_ID',
  '[REDACTED_PATIENT_ID]': 'PATIENT_ID',
  '[REDACTED_EU_BSN]': 'EU_ID',
  '[REDACTED_EU_ID]': 'EU_ID',
  '[REDACTED_EU_TAX_ID]': 'EU_ID',
  '[REDACTED_BR_CPF]': 'EU_ID',
};

export function normalizeAllowedPiiEntities(input: unknown): PiiEntityType[] {
  const rawList = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(',')
      : [];
  const out: PiiEntityType[] = [];
  const seen = new Set<string>();
  for (const item of rawList) {
    if (typeof item !== 'string') continue;
    const key = item.trim().toUpperCase().replace(/[\s-]+/g, '_');
    if (VALID_SET.has(key) && !seen.has(key)) {
      seen.add(key);
      out.push(key as PiiEntityType);
    }
  }
  return out;
}

export function resolveFindingPiiEntity(finding: Pick<GuardFinding, 'redactionToken' | 'label'>): PiiEntityType | null {
  if (finding.redactionToken && TOKEN_TO_ENTITY[finding.redactionToken]) {
    return TOKEN_TO_ENTITY[finding.redactionToken];
  }
  const label = (finding.label ?? '').toLowerCase();
  if (label.includes('email')) return 'EMAIL';
  if (label.includes('phone') || label.includes('mobile')) return 'PHONE';
  if (label.includes('address')) return 'ADDRESS';
  if (label.includes('date of birth')) return 'DOB';
  if (label.includes('ip address')) return 'IP_ADDRESS';
  if (label.includes('credit card')) return 'CREDIT_CARD';
  if (label.includes('ssn')) return 'SSN';
  if (label.includes('aadhaar')) return 'AADHAAR';
  if (label.includes('pan-like')) return 'PAN';
  if (label.includes('gstin')) return 'GSTIN';
  if (label.includes('upi')) return 'UPI';
  if (label.includes('ifsc')) return 'IFSC';
  if (label.includes('bank account')) return 'BANK_ACCOUNT';
  if (label.includes('iban')) return 'IBAN';
  if (label.includes('student')) return 'STUDENT_ID';
  if (label.includes('patient')) return 'PATIENT_ID';
  if (label.includes('bsn') || label.includes('nie/nif') || label.includes('codice') || label.includes('cpf')) return 'EU_ID';
  return null;
}
