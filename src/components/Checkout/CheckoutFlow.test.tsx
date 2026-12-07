import { act, fireEvent, screen } from '@testing-library/react';
import { renderWithThemeProvider } from 'utils/test/test-utils';
import CheckoutFlow from './CheckoutFlow';

const baseProps = {
  products: [
    {
      id: 1,
      sku: 1,
      title: 'Test Product',
      description: 'd',
      availableSizes: ['S'],
      style: 'style',
      price: 10,
      installments: 0,
      currencyId: 'USD',
      currencyFormat: '$',
      isFreeShipping: false,
      quantity: 1,
    },
  ],
  total: {
    productQuantity: 1,
    installments: 0,
    totalPrice: 10,
    currencyId: 'USD',
    currencyFormat: '$',
  },
  onApprovedClearCart: jest.fn(),
  onCancel: jest.fn(),
};

const enterContactDetails = () => {
  fireEvent.change(screen.getByLabelText(/email/i), {
    target: { value: 'test@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/first name/i), {
    target: { value: 'Taylor' },
  });
  fireEvent.change(screen.getByLabelText(/last name/i), {
    target: { value: 'Shopper' },
  });
  fireEvent.change(screen.getByLabelText(/^address$/i), {
    target: { value: 'Street 1' },
  });
  fireEvent.change(screen.getByLabelText(/^city$/i), {
    target: { value: 'Town' },
  });
  fireEvent.change(screen.getByLabelText(/postal code/i), {
    target: { value: '12345' },
  });
  fireEvent.change(screen.getByLabelText(/country/i), {
    target: { value: 'US' },
  });
};

const enterPaymentDetails = (cardNumber: string) => {
  const nextYear = new Date().getFullYear() + 1;
  fireEvent.change(screen.getByLabelText(/card number/i), {
    target: { value: cardNumber },
  });
  fireEvent.change(screen.getByLabelText(/expiry/i), {
    target: { value: `01/${String(nextYear).slice(-2)}` },
  });
  fireEvent.change(screen.getByLabelText(/cvv/i), {
    target: { value: '123' },
  });
};

const enterReview = (cardNumber: string) => {
  enterContactDetails();
  fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
  enterPaymentDetails(cardNumber);
  fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
};

describe('[components] - CheckoutFlow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('approved card clears cart and shows the confirmed order', () => {
    renderWithThemeProvider(<CheckoutFlow {...baseProps} />);

    enterReview('4242424242424242');
    expect(
      screen.getByRole('heading', { name: /review & confirm/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Test Product/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /confirm payment/i }));

    expect(baseProps.onApprovedClearCart).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/order confirmed/i)).toBeInTheDocument();
    expect(screen.getByText(/MOCK-/i)).toBeInTheDocument();
  });

  test('declined card preserves the cart and offers retry', () => {
    renderWithThemeProvider(<CheckoutFlow {...baseProps} />);

    enterReview('4000000000000002');
    fireEvent.click(screen.getByRole('button', { name: /confirm payment/i }));

    expect(baseProps.onApprovedClearCart).not.toHaveBeenCalled();
    expect(screen.getByText(/payment declined/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /retry payment/i })
    ).toBeInTheDocument();
  });

  test('guards against duplicate confirmation', () => {
    renderWithThemeProvider(<CheckoutFlow {...baseProps} />);

    enterReview('4242424242424242');
    const confirmButton = screen.getByRole('button', {
      name: /confirm payment/i,
    });

    act(() => {
      confirmButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      confirmButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(baseProps.onApprovedClearCart).toHaveBeenCalledTimes(1);
  });

  test('contact errors are associated with fields and prevent progression', () => {
    renderWithThemeProvider(<CheckoutFlow {...baseProps} />);

    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));

    const email = screen.getByLabelText(/email/i);
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAttribute('aria-describedby', 'checkout-email-error');
    expect(email).toHaveFocus();
    expect(
      screen.queryByRole('heading', { name: /^payment$/i })
    ).not.toBeInTheDocument();
  });

  test('unsupported card numbers cannot proceed to review', () => {
    renderWithThemeProvider(<CheckoutFlow {...baseProps} />);

    enterContactDetails();
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    enterPaymentDetails('4111111111111111');
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));

    expect(
      screen.queryByRole('heading', { name: /review & confirm/i })
    ).not.toBeInTheDocument();
    const cardNumber = screen.getByLabelText(/card number/i);
    expect(cardNumber).toHaveAttribute('aria-invalid', 'true');
    expect(cardNumber).toHaveAttribute(
      'aria-describedby',
      'checkout-cardNumber-error'
    );
    expect(cardNumber).toHaveFocus();
    expect(screen.getByRole('alert')).toHaveTextContent(
      /supported demo card numbers/i
    );
  });

  test('does not persist or log payment details', () => {
    const cardNumber = '4242424242424242';
    const cvv = '123';
    const setItem = jest.spyOn(Storage.prototype, 'setItem');
    const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    const xhrOpen = jest.spyOn(XMLHttpRequest.prototype, 'open');
    const xhrSend = jest.spyOn(XMLHttpRequest.prototype, 'send');
    const originalFetch = window.fetch;
    const fetch = jest.fn();
    window.fetch = fetch;

    try {
      renderWithThemeProvider(<CheckoutFlow {...baseProps} />);

      enterReview(cardNumber);
      fireEvent.click(screen.getByRole('button', { name: /confirm payment/i }));

      expect(setItem).not.toHaveBeenCalled();
      expect(fetch).not.toHaveBeenCalled();
      expect(xhrOpen).not.toHaveBeenCalled();
      expect(xhrSend).not.toHaveBeenCalled();
      const loggedOutput = log.mock.calls
        .map((call) => call.join(' '))
        .join(' ');
      expect(loggedOutput).not.toContain(cardNumber);
      expect(loggedOutput).not.toContain(cvv);
    } finally {
      window.fetch = originalFetch;
    }
  });
});
