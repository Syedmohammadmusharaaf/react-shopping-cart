import { simulatePayment } from './paymentSimulation';

describe('simulatePayment', () => {
  it('approves 4242 card', () => {
    expect(simulatePayment('4242424242424242')).toEqual({ status: 'approved' });
  });

  it('declines 4000...0002 as card declined', () => {
    expect(simulatePayment('4000000000000002')).toEqual({
      status: 'declined',
      reason: 'card_declined',
      message: 'Card declined',
    });
  });

  it('declines 4000...9995 as insufficient funds', () => {
    expect(simulatePayment('4000000000009995')).toEqual({
      status: 'declined',
      reason: 'insufficient_funds',
      message: 'Insufficient funds',
    });
  });

  it('declines 4000...0069 as expired card', () => {
    expect(simulatePayment('4000000000000069')).toEqual({
      status: 'declined',
      reason: 'expired_card',
      message: 'Expired card',
    });
  });

  it('trims spaces in card number', () => {
    expect(simulatePayment('4242 4242 4242 4242')).toEqual({
      status: 'approved',
    });
  });

  it('does not approve unsupported cards or non-space formatting', () => {
    expect(simulatePayment('4111111111111111').status).toBe('declined');
    expect(simulatePayment('4242-4242-4242-4242').status).toBe('declined');
  });
});
