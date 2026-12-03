import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ICartProduct, ICartTotal } from 'models';
import {
  PaymentSimulationResult,
  simulatePayment,
} from 'domain/paymentSimulation';
import {
  isNonEmpty,
  isValidCardNumber,
  isValidCvv,
  isValidEmail,
  parseAndValidateExpiry,
} from 'utils/checkoutValidators';
import formatPrice from 'utils/formatPrice';

import * as S from './style';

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

interface OrderSnapshot {
  products: ICartProduct[];
  total: ICartTotal;
}

export type CheckoutResultState =
  | { status: 'idle' }
  | { status: 'approved'; orderRef: string; order: OrderSnapshot }
  | { status: 'declined'; message: string; order: OrderSnapshot };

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
  onCancel(): void;
}

interface InputFieldProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  type?: 'email' | 'text';
  inputMode?: 'numeric' | 'email';
  autoComplete?: string;
  maxLength?: number;
  onChange(value: string): void;
  onBlur(): void;
}

const InputField = ({
  id,
  label,
  value,
  error,
  type = 'text',
  inputMode,
  autoComplete,
  maxLength,
  onChange,
  onBlur,
}: InputFieldProps) => (
  <S.Field>
    <S.Label htmlFor={id}>{label}</S.Label>
    <S.Input
      id={id}
      name={id}
      type={type}
      value={value}
      inputMode={inputMode}
      autoComplete={autoComplete}
      maxLength={maxLength}
      required
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      onBlur={onBlur}
      onChange={(event) => onChange(event.target.value)}
    />
    {error ? (
      <S.ErrorMessage id={`${id}-error`} role="alert">
        {error}
      </S.ErrorMessage>
    ) : null}
  </S.Field>
);

interface OrderSummaryProps {
  products: ICartProduct[];
  total: ICartTotal;
}

const OrderSummary = ({ products, total }: OrderSummaryProps) => (
  <S.Summary aria-label="Order summary">
    <S.SummaryHeading>Order summary</S.SummaryHeading>
    {products.length ? (
      <S.SummaryList>
        {products.map((product) => (
          <li key={product.id}>
            {product.title} x {product.quantity}
          </li>
        ))}
      </S.SummaryList>
    ) : (
      <p>Your cart is empty.</p>
    )}
    <S.SummaryTotal>
      Total: {total.currencyFormat}{' '}
      {formatPrice(total.totalPrice, total.currencyId)}
    </S.SummaryTotal>
  </S.Summary>
);

const CheckoutFlow = ({
  products,
  total,
  onApprovedClearCart,
  onCancel,
}: CheckoutFlowProps) => {
  const [step, setStep] = useState<CheckoutStep>('contact');
  const [contactShipping, setContactShipping] =
    useState<ContactShippingDetails>(initialContactShipping);
  const [payment, setPayment] = useState<PaymentDetails>(initialPayment);
  const [hasAttemptedContact, setHasAttemptedContact] = useState(false);
  const [hasAttemptedPayment, setHasAttemptedPayment] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>(
    {}
  );
  const [result, setResult] = useState<CheckoutResultState>({ status: 'idle' });
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const submitLock = useRef(false);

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
      errors.cardNumber = 'Use one of the four supported demo card numbers';

    const expiryValidation = parseAndValidateExpiry(payment.expiry);
    if (!expiryValidation.valid) errors.expiry = expiryValidation.message;

    if (!isValidCvv(payment.cvv)) errors.cvv = 'CVV must be 3 or 4 digits';

    return errors;
  }, [payment.cardNumber, payment.cvv, payment.expiry]);

  const hasItems = products.length > 0 && total.productQuantity > 0;
  const stepLabel =
    step === 'contact'
      ? 'Step 1 of 3: Contact & Shipping'
      : step === 'payment'
      ? 'Step 2 of 3: Payment'
      : step === 'review'
      ? 'Step 3 of 3: Review & Confirm'
      : 'Checkout result';

  useEffect(() => {
    stepHeadingRef.current?.focus();
  }, [step]);

  const markTouched = (field: string) => {
    setTouchedFields((previous) => ({ ...previous, [field]: true }));
  };

  const visibleContactError = (field: string): string | undefined => {
    if (!hasAttemptedContact && !touchedFields[field]) return undefined;
    return contactErrors[field];
  };

  const visiblePaymentError = (field: string): string | undefined => {
    if (!hasAttemptedPayment && !touchedFields[field]) return undefined;
    return paymentErrors[field];
  };

  const focusFirstInvalidField = (errors: Record<string, string>) => {
    const firstInvalidField = Object.keys(errors)[0];
    if (firstInvalidField) {
      document.getElementById(`checkout-${firstInvalidField}`)?.focus();
    }
  };

  const goNext = () => {
    if (!hasItems) return;

    if (step === 'contact') {
      setHasAttemptedContact(true);
      if (Object.keys(contactErrors).length) {
        focusFirstInvalidField(contactErrors);
        return;
      }
      setStep('payment');
    } else if (step === 'payment') {
      setHasAttemptedPayment(true);
      if (Object.keys(paymentErrors).length) {
        focusFirstInvalidField(paymentErrors);
        return;
      }
      setStep('review');
    }
  };

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    goNext();
  };

  const handlePaymentSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    goNext();
  };

  const goBack = () => {
    if (step === 'payment') setStep('contact');
    else if (step === 'review') setStep('payment');
  };

  const returnToReview = () => {
    setResult({ status: 'idle' });
    submitLock.current = false;
    setStep('review');
  };

  const submit = () => {
    if (submitLock.current || !hasItems) return;

    submitLock.current = true;
    const order: OrderSnapshot = {
      products: products.map((product) => ({
        ...product,
        availableSizes: [...product.availableSizes],
      })),
      total: { ...total },
    };
    const simulation: PaymentSimulationResult = simulatePayment(
      payment.cardNumber
    );

    if (simulation.status === 'approved') {
      const orderRef = generateOrderRef();
      onApprovedClearCart();
      setPayment(initialPayment);
      setResult({ status: 'approved', orderRef, order });
    } else {
      setResult({ status: 'declined', message: simulation.message, order });
    }
    setStep('result');
  };

  const retry = () => {
    setResult({ status: 'idle' });
    setHasAttemptedPayment(false);
    submitLock.current = false;
    setStep('payment');
  };

  const renderOrderSummary = (
    summaryProducts = products,
    summaryTotal = total
  ) => <OrderSummary products={summaryProducts} total={summaryTotal} />;

  return (
    <S.Flow>
      <S.Heading>Checkout</S.Heading>
      <S.Status aria-live="polite">{stepLabel}</S.Status>
      {step !== 'result' && !hasItems ? (
        <S.ErrorMessage role="alert">
          Your cart is empty. Return to the cart to start again.
        </S.ErrorMessage>
      ) : null}

      {step === 'contact' ? (
        <section>
          <S.StepHeading ref={stepHeadingRef} tabIndex={-1}>
            Contact &amp; Shipping
          </S.StepHeading>
          {renderOrderSummary()}
          <S.Form noValidate onSubmit={handleContactSubmit}>
            <InputField
              id="checkout-email"
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={contactShipping.email}
              error={visibleContactError('email')}
              onBlur={() => markTouched('email')}
              onChange={(email) =>
                setContactShipping((details) => ({ ...details, email }))
              }
            />
            <InputField
              id="checkout-firstName"
              label="First name"
              autoComplete="given-name"
              value={contactShipping.firstName}
              error={visibleContactError('firstName')}
              onBlur={() => markTouched('firstName')}
              onChange={(firstName) =>
                setContactShipping((details) => ({ ...details, firstName }))
              }
            />
            <InputField
              id="checkout-lastName"
              label="Last name"
              autoComplete="family-name"
              value={contactShipping.lastName}
              error={visibleContactError('lastName')}
              onBlur={() => markTouched('lastName')}
              onChange={(lastName) =>
                setContactShipping((details) => ({ ...details, lastName }))
              }
            />
            <InputField
              id="checkout-address1"
              label="Address"
              autoComplete="street-address"
              value={contactShipping.address1}
              error={visibleContactError('address1')}
              onBlur={() => markTouched('address1')}
              onChange={(address1) =>
                setContactShipping((details) => ({ ...details, address1 }))
              }
            />
            <InputField
              id="checkout-city"
              label="City"
              autoComplete="address-level2"
              value={contactShipping.city}
              error={visibleContactError('city')}
              onBlur={() => markTouched('city')}
              onChange={(city) =>
                setContactShipping((details) => ({ ...details, city }))
              }
            />
            <InputField
              id="checkout-postalCode"
              label="Postal code"
              autoComplete="postal-code"
              value={contactShipping.postalCode}
              error={visibleContactError('postalCode')}
              onBlur={() => markTouched('postalCode')}
              onChange={(postalCode) =>
                setContactShipping((details) => ({ ...details, postalCode }))
              }
            />
            <InputField
              id="checkout-country"
              label="Country"
              autoComplete="country-name"
              value={contactShipping.country}
              error={visibleContactError('country')}
              onBlur={() => markTouched('country')}
              onChange={(country) =>
                setContactShipping((details) => ({ ...details, country }))
              }
            />
            <S.Actions>
              <S.Button type="submit">Next</S.Button>
              <S.SecondaryButton type="button" onClick={onCancel}>
                Back to cart
              </S.SecondaryButton>
            </S.Actions>
          </S.Form>
        </section>
      ) : null}

      {step === 'payment' ? (
        <section>
          <S.StepHeading ref={stepHeadingRef} tabIndex={-1}>
            Payment
          </S.StepHeading>
          <S.Description>
            Demo payment only. Use one of the four supported dummy card numbers;
            no payment provider is contacted.
          </S.Description>
          <S.Form noValidate onSubmit={handlePaymentSubmit}>
            <InputField
              id="checkout-cardNumber"
              label="Card number"
              inputMode="numeric"
              autoComplete="off"
              maxLength={19}
              value={payment.cardNumber}
              error={visiblePaymentError('cardNumber')}
              onBlur={() => markTouched('cardNumber')}
              onChange={(cardNumber) =>
                setPayment((details) => ({ ...details, cardNumber }))
              }
            />
            <InputField
              id="checkout-expiry"
              label="Expiry (MM/YY)"
              inputMode="numeric"
              autoComplete="off"
              maxLength={7}
              value={payment.expiry}
              error={visiblePaymentError('expiry')}
              onBlur={() => markTouched('expiry')}
              onChange={(expiry) =>
                setPayment((details) => ({ ...details, expiry }))
              }
            />
            <InputField
              id="checkout-cvv"
              label="CVV"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={payment.cvv}
              error={visiblePaymentError('cvv')}
              onBlur={() => markTouched('cvv')}
              onChange={(cvv) => setPayment((details) => ({ ...details, cvv }))}
            />
            <S.Actions>
              <S.SecondaryButton type="button" onClick={goBack}>
                Back
              </S.SecondaryButton>
              <S.Button type="submit">Next</S.Button>
              <S.SecondaryButton type="button" onClick={onCancel}>
                Back to cart
              </S.SecondaryButton>
            </S.Actions>
          </S.Form>
        </section>
      ) : null}

      {step === 'review' ? (
        <section>
          <S.StepHeading ref={stepHeadingRef} tabIndex={-1}>
            Review &amp; Confirm
          </S.StepHeading>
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
          {renderOrderSummary()}
          <S.Actions>
            <S.SecondaryButton type="button" onClick={goBack}>
              Back
            </S.SecondaryButton>
            <S.Button
              type="button"
              onClick={submit}
              disabled={!hasItems || submitLock.current}
            >
              Confirm payment
            </S.Button>
            <S.SecondaryButton type="button" onClick={onCancel}>
              Back to cart
            </S.SecondaryButton>
          </S.Actions>
        </section>
      ) : null}

      {step === 'result' ? (
        <section>
          <S.StepHeading ref={stepHeadingRef} tabIndex={-1}>
            Result
          </S.StepHeading>
          {result.status === 'approved' ? (
            <>
              <S.Status role="status" aria-live="polite">
                Order confirmed. Reference: {result.orderRef}
              </S.Status>
              {renderOrderSummary(result.order.products, result.order.total)}
              <S.Actions>
                <S.Button type="button" onClick={onCancel}>
                  Back to cart
                </S.Button>
              </S.Actions>
            </>
          ) : result.status === 'declined' ? (
            <>
              <S.ErrorMessage role="alert">
                Payment declined: {result.message}
              </S.ErrorMessage>
              {renderOrderSummary(result.order.products, result.order.total)}
              <S.Actions>
                <S.SecondaryButton type="button" onClick={returnToReview}>
                  Back
                </S.SecondaryButton>
                <S.Button type="button" onClick={retry}>
                  Retry payment
                </S.Button>
                <S.SecondaryButton type="button" onClick={onCancel}>
                  Back to cart
                </S.SecondaryButton>
              </S.Actions>
            </>
          ) : null}
        </section>
      ) : null}
    </S.Flow>
  );
};

export default CheckoutFlow;
