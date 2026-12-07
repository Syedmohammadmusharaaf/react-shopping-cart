export const isNonEmpty = (value: string): boolean => value.trim().length > 0;

export const isValidEmail = (email: string): boolean => {
  // simple, pragmatic email check for demo UI
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

const supportedDemoCardNumbers = new Set([
  '4242424242424242',
  '4000000000000002',
  '4000000000009995',
  '4000000000000069',
]);

export const normalizeCardNumber = (value: string): string | null => {
  if (!/^[0-9 ]+$/.test(value)) return null;

  const digits = value.replace(/ /g, '');
  return digits.length === 16 ? digits : null;
};

export const isValidCardNumber = (cardNumber: string): boolean => {
  const normalized = normalizeCardNumber(cardNumber);
  return normalized !== null && supportedDemoCardNumbers.has(normalized);
};

export type ExpiryValidation =
  | { valid: true; month: number; year: number }
  | { valid: false; message: string };

export const parseAndValidateExpiry = (expiryRaw: string): ExpiryValidation => {
  const value = (expiryRaw ?? '').trim();
  // Accept MM/YY or MM/YYYY
  const match = /^\s*(\d{2})\s*\/\s*(\d{2}|\d{4})\s*$/.exec(value);

  if (!match)
    return { valid: false, message: 'Expiry must be in MM/YY format' };

  const month = Number(match[1]);
  let year = Number(match[2]);

  if (Number.isNaN(month) || Number.isNaN(year)) {
    return { valid: false, message: 'Expiry is invalid' };
  }

  if (month < 1 || month > 12) {
    return { valid: false, message: 'Expiry month must be between 01 and 12' };
  }

  if (year < 100) {
    // convert YY -> 20YY (demo assumption)
    year = 2000 + year;
  }

  // Expire at end of month
  const now = new Date();
  const exp = new Date(year, month, 0, 23, 59, 59, 999);

  if (exp < now) {
    return { valid: false, message: 'Card is expired' };
  }

  return { valid: true, month, year };
};

export const isValidCvv = (cvv: string): boolean => {
  return /^\d{3,4}$/.test(cvv);
};
