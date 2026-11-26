import { useMemo, useState } from 'react';
import { ICartProduct, ICartTotal } from 'models';
import {
  simulatePayment,
  PaymentSimulationResult,
} from 'domain/paymentSimulation';
import {
  isNonEmpty,
  isValidCardNumber,
  isValidCvv,
  isValidEmail,
  parseAndValidateExpiry,
} from 'utils/checkoutValidators';

export type CheckoutStep = 'contact' | 'payment' | 'review' | 'result';

export interface ContactShippingDetails {
  email: string;
  firstName: string;
  lastName: string;
  address1: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface PaymentDetails {
  cardNumber: string;
  expiry: string;
  cvv: string;
}

export type CheckoutResultState =
  | { status: 'idle' }
  | { status: 'approved'; orderRef: string }
  | { status: 'declined'; message: string };

const initialContactShipping: ContactShippingDetails = {
  email: '',
  firstName: '',
  lastName: '',
  address1: '',
  city: '',
  postalCode: '',
  country: '',
};

const initialPayment: PaymentDetails = {
  cardNumber: '',
  expiry: '',
  cvv: '',
};

const generateOrderRef = (): string => {
  const ts = Date.now();
  const rand = Math.random().toString(16).slice(2, 8).toUpperCase();
  return `MOCK-${ts}-${rand}`;
};

interface CheckoutFlowProps {
  products: ICartProduct[];
  total: ICartTotal;
  onApprovedClearCart(): void;
}

const CheckoutFlow = ({
  products,
  total,
  onApprovedClearCart,
}: CheckoutFlowProps) => {
  const [step, setStep] = useState<CheckoutStep>('contact');
  const [contactShipping, setContactShipping] =
    useState<ContactShippingDetails>(initialContactShipping);
  const [payment, setPayment] = useState<PaymentDetails>(initialPayment);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<CheckoutResultState>({ status: 'idle' });

  const currencyLabel = useMemo(
    () => `${total.currencyFormat} ${total.totalPrice}`,
    [total.currencyFormat, total.totalPrice]
  );

  const contactErrors = useMemo(() => {
    const errors: Record<string, string> = {};

    if (!isValidEmail(contactShipping.email))
      errors.email = 'Enter a valid email';
    if (!isNonEmpty(contactShipping.firstName))
      errors.firstName = 'First name is required';
    if (!isNonEmpty(contactShipping.lastName))
      errors.lastName = 'Last name is required';
    if (!isNonEmpty(contactShipping.address1))
      errors.address1 = 'Address is required';
    if (!isNonEmpty(contactShipping.city)) errors.city = 'City is required';
    if (!isNonEmpty(contactShipping.postalCode))
      errors.postalCode = 'Postal code is required';
    if (!isNonEmpty(contactShipping.country))
      errors.country = 'Country is required';

    return errors;
  }, [contactShipping]);

  const paymentErrors = useMemo(() => {
    const errors: Record<string, string> = {};

    if (!isValidCardNumber(payment.cardNumber))
      errors.cardNumber = 'Card number must be 16 digits';

    const expiryValidation = parseAndValidateExpiry(payment.expiry);
    if (!expiryValidation.valid) errors.expiry = expiryValidation.message;

    if (!isValidCvv(payment.cvv)) errors.cvv = 'CVV must be 3 or 4 digits';

    return errors;
  }, [payment.cardNumber, payment.cvv, payment.expiry]);

  const canProceedContact = Object.keys(contactErrors).length === 0;
  const canProceedPayment = Object.keys(paymentErrors).length === 0;

  const goNext = () => {
    if (step === 'contact' && canProceedContact) setStep('payment');
    else if (step === 'payment' && canProceedPayment) setStep('review');
  };

  const goBack = () => {
    if (step === 'payment') setStep('contact');
    else if (step === 'review') setStep('payment');
    else if (step === 'result') setStep('review');
  };

  const submit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const simulation: PaymentSimulationResult = simulatePayment(
        payment.cardNumber
      );

      if (simulation.status === 'approved') {
        const orderRef = generateOrderRef();
        onApprovedClearCart();
        setResult({ status: 'approved', orderRef });
        setStep('result');
      } else {
        setResult({ status: 'declined', message: simulation.message });
        setStep('result');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const retry = () => {
    setResult({ status: 'idle' });
    setStep('payment');
  };

  // Minimal markup; styling can be refined if needed.
  return (
    <div aria-label="Checkout" style={{ padding: 16 }}>
      <div aria-live="polite" style={{ minHeight: 20 }}>
        {step !== 'result' ? null : result.status === 'declined' ? (
          <span role="alert">Payment failed: {result.message}</span>
        ) : result.status === 'approved' ? (
          <span>Payment approved.</span>
        ) : null}
      </div>

      <h2 style={{ marginTop: 0 }}>Checkout</h2>
      <p style={{ marginTop: 0 }}>Order total: {currencyLabel}</p>

      {step === 'contact' ? (
        <section>
          <h3>Contact & Shipping</h3>

          <label>
            Email
            <input
              value={contactShipping.email}
              onChange={(e) =>
                setContactShipping((s) => ({ ...s, email: e.target.value }))
              }
            />
          </label>
          {contactErrors.email ? (
            <div role="alert">{contactErrors.email}</div>
          ) : null}

          <label>
            First name
            <input
              value={contactShipping.firstName}
              onChange={(e) =>
                setContactShipping((s) => ({ ...s, firstName: e.target.value }))
              }
            />
          </label>
          {contactErrors.firstName ? (
            <div role="alert">{contactErrors.firstName}</div>
          ) : null}

          <label>
            Last name
            <input
              value={contactShipping.lastName}
              onChange={(e) =>
                setContactShipping((s) => ({ ...s, lastName: e.target.value }))
              }
            />
          </label>
          {contactErrors.lastName ? (
            <div role="alert">{contactErrors.lastName}</div>
          ) : null}

          <label>
            Address
            <input
              value={contactShipping.address1}
              onChange={(e) =>
                setContactShipping((s) => ({ ...s, address1: e.target.value }))
              }
            />
          </label>
          {contactErrors.address1 ? (
            <div role="alert">{contactErrors.address1}</div>
          ) : null}

          <label>
            City
            <input
              value={contactShipping.city}
              onChange={(e) =>
                setContactShipping((s) => ({ ...s, city: e.target.value }))
              }
            />
          </label>
          {contactErrors.city ? (
            <div role="alert">{contactErrors.city}</div>
          ) : null}

          <label>
            Postal code
            <input
              value={contactShipping.postalCode}
              onChange={(e) =>
                setContactShipping((s) => ({
                  ...s,
                  postalCode: e.target.value,
                }))
              }
            />
          </label>
          {contactErrors.postalCode ? (
            <div role="alert">{contactErrors.postalCode}</div>
          ) : null}

          <label>
            Country
            <input
              value={contactShipping.country}
              onChange={(e) =>
                setContactShipping((s) => ({ ...s, country: e.target.value }))
              }
            />
          </label>
          {contactErrors.country ? (
            <div role="alert">{contactErrors.country}</div>
          ) : null}

          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button onClick={goNext} disabled={!canProceedContact}>
              Next
            </button>
          </div>
        </section>
      ) : null}

      {step === 'payment' ? (
        <section>
          <h3>Payment</h3>
          <p>
            This is a <strong>demo</strong> checkout. Use a dummy card number.
          </p>

          <label>
            Card number
            <input
              value={payment.cardNumber}
              inputMode="numeric"
              autoComplete="cc-number"
              onChange={(e) =>
                setPayment((s) => ({ ...s, cardNumber: e.target.value }))
              }
            />
          </label>
          {paymentErrors.cardNumber ? (
            <div role="alert">{paymentErrors.cardNumber}</div>
          ) : null}

          <label>
            Expiry (MM/YY)
            <input
              value={payment.expiry}
              inputMode="numeric"
              autoComplete="cc-exp"
              onChange={(e) =>
                setPayment((s) => ({ ...s, expiry: e.target.value }))
              }
            />
          </label>
          {paymentErrors.expiry ? (
            <div role="alert">{paymentErrors.expiry}</div>
          ) : null}

          <label>
            CVV
            <input
              value={payment.cvv}
              inputMode="numeric"
              autoComplete="cc-csc"
              onChange={(e) =>
                setPayment((s) => ({ ...s, cvv: e.target.value }))
              }
            />
          </label>
          {paymentErrors.cvv ? (
            <div role="alert">{paymentErrors.cvv}</div>
          ) : null}

          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button onClick={goBack}>Back</button>
            <button onClick={goNext} disabled={!canProceedPayment}>
              Next
            </button>
          </div>
        </section>
      ) : null}

      {step === 'review' ? (
        <section>
          <h3>Review & Confirm</h3>

          <div>
            <h4>Contact</h4>
            <div>{contactShipping.email}</div>
          </div>
          <div>
            <h4>Ship to</h4>
            <div>
              {contactShipping.firstName} {contactShipping.lastName}
            </div>
            <div>{contactShipping.address1}</div>
            <div>
              {contactShipping.city} {contactShipping.postalCode}
            </div>
            <div>{contactShipping.country}</div>
          </div>

          <div>
            <h4>Items</h4>
            <ul>
              {products.map((p) => (
                <li key={p.id}>
                  {p.title} x {p.quantity}
                </li>
              ))}
            </ul>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button onClick={goBack}>Back</button>
            <button onClick={submit} disabled={isSubmitting}>
              {isSubmitting ? 'Processing…' : 'Confirm payment'}
            </button>
          </div>
        </section>
      ) : null}

      {step === 'result' ? (
        <section>
          <h3>Result</h3>

          {result.status === 'approved' ? (
            <div>
              <p>
                Order confirmed. Reference: <strong>{result.orderRef}</strong>
              </p>
              <p>Total: {currencyLabel}</p>
            </div>
          ) : result.status === 'declined' ? (
            <div>
              <p role="alert">Payment declined: {result.message}</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={goBack}>Back</button>
                <button onClick={retry}>Retry payment</button>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
};

export default CheckoutFlow;
