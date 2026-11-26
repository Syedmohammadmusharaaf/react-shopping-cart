import { render, screen, fireEvent } from '@testing-library/react';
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
};

describe('[components] - CheckoutFlow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('approved card clears cart and shows confirmation', () => {
    render(<CheckoutFlow {...baseProps} />);

    // Step 1
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: 'A' },
    });
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: 'B' },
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

    fireEvent.click(screen.getByRole('button', { name: /next/i }));

    // Step 2
    const nextYear = new Date().getFullYear() + 1;
    fireEvent.change(screen.getByLabelText(/card number/i), {
      target: { value: '4242424242424242' },
    });
    fireEvent.change(screen.getByLabelText(/expiry/i), {
      target: { value: `01/${String(nextYear).slice(-2)}` },
    });
    fireEvent.change(screen.getByLabelText(/cvv/i), {
      target: { value: '123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /next/i }));

    // Review
    fireEvent.click(screen.getByRole('button', { name: /confirm payment/i }));

    expect(baseProps.onApprovedClearCart).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/order confirmed/i)).toBeInTheDocument();
    expect(screen.getByText(/MOCK-/i)).toBeInTheDocument();
  });

  test('declined card does not clear cart and allows retry', () => {
    render(<CheckoutFlow {...baseProps} />);

    // Step 1 (minimum valid)
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: 'A' },
    });
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: 'B' },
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
    fireEvent.click(screen.getByRole('button', { name: /next/i }));

    // Step 2
    const nextYear = new Date().getFullYear() + 1;
    fireEvent.change(screen.getByLabelText(/card number/i), {
      target: { value: '4000000000000002' },
    });
    fireEvent.change(screen.getByLabelText(/expiry/i), {
      target: { value: `01/${String(nextYear).slice(-2)}` },
    });
    fireEvent.change(screen.getByLabelText(/cvv/i), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /next/i }));

    fireEvent.click(screen.getByRole('button', { name: /confirm payment/i }));

    expect(baseProps.onApprovedClearCart).not.toHaveBeenCalled();
    expect(screen.getByText(/payment declined/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /retry payment/i })
    ).toBeInTheDocument();
  });
});
