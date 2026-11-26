export const isNonEmpty = (value: string): boolean => value.trim().length > 0;

export const isValidEmail = (email: string): boolean => {
  // simple, pragmatic email check for demo UI
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

export const normalizeDigits = (value: string): string =>
  value.replace(/\D+/g, '');

export const isValidCardNumber = (cardNumber: string): boolean => {
  const digits = normalizeDigits(cardNumber);
  // Dummy cards are 16 digits.
  return digits.length === 16;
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
  const digits = normalizeDigits(cvv);
  return digits.length === 3 || digits.length === 4;
};
