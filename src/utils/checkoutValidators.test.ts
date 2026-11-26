import {
  isNonEmpty,
  isValidEmail,
  isValidCardNumber,
  parseAndValidateExpiry,
  isValidCvv,
} from './checkoutValidators';

describe('checkoutValidators', () => {
  it('isNonEmpty', () => {
    expect(isNonEmpty('a')).toBe(true);
    expect(isNonEmpty('   ')).toBe(false);
  });

  it('isValidEmail', () => {
    expect(isValidEmail('test@example.com')).toBe(true);
    expect(isValidEmail('bad-email')).toBe(false);
  });

  it('isValidCardNumber', () => {
    expect(isValidCardNumber('4242424242424242')).toBe(true);
    expect(isValidCardNumber('4242 4242 4242 4242')).toBe(true);
    expect(isValidCardNumber('123')).toBe(false);
  });

  it('parseAndValidateExpiry accepts MM/YY and MM/YYYY', () => {
    const futureYear = new Date().getFullYear() + 1;
    expect(
      parseAndValidateExpiry(`01/${String(futureYear).slice(-2)}`).valid
    ).toBe(true);
    expect(parseAndValidateExpiry(`01/${futureYear}`).valid).toBe(true);
  });

  it('parseAndValidateExpiry rejects invalid formats', () => {
    expect(parseAndValidateExpiry('1/25')).toEqual({
      valid: false,
      message: 'Expiry must be in MM/YY format',
    });
  });

  it('isValidCvv', () => {
    expect(isValidCvv('123')).toBe(true);
    expect(isValidCvv('1234')).toBe(true);
    expect(isValidCvv('12')).toBe(false);
  });
});
