import { normalizeCardNumber } from 'utils/checkoutValidators';

export type PaymentDeclineReason =
  | 'card_declined'
  | 'insufficient_funds'
  | 'expired_card';

export type PaymentSimulationResult =
  | { status: 'approved' }
  | {
      status: 'declined';
      reason: PaymentDeclineReason;
      message: string;
    };

const CARD_APPROVED = '4242424242424242';
const CARD_DECLINED = '4000000000000002';
const CARD_INSUFFICIENT_FUNDS = '4000000000009995';
const CARD_EXPIRED = '4000000000000069';

/**
 * Simulate a card payment locally.
 *
 * Security: This function must stay pure: no logging, no persistence, no network.
 */
export const simulatePayment = (
  cardNumberRaw: string
): PaymentSimulationResult => {
  const cardNumber = normalizeCardNumber(cardNumberRaw ?? '') ?? '';

  switch (cardNumber) {
    case CARD_APPROVED:
      return { status: 'approved' };

    case CARD_DECLINED:
      return {
        status: 'declined',
        reason: 'card_declined',
        message: 'Card declined',
      };

    case CARD_INSUFFICIENT_FUNDS:
      return {
        status: 'declined',
        reason: 'insufficient_funds',
        message: 'Insufficient funds',
      };

    case CARD_EXPIRED:
      return {
        status: 'declined',
        reason: 'expired_card',
        message: 'Expired card',
      };

    default:
      // Keep defaults simple and user-friendly for demo.
      return {
        status: 'declined',
        reason: 'card_declined',
        message: 'Card declined',
      };
  }
};
