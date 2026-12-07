import { fireEvent, screen } from '@testing-library/react';
import { useEffect, useRef } from 'react';
import { CartProvider, useCart } from 'contexts/cart-context';
import { ICartProduct } from 'models';
import { mockCartProducts } from 'utils/test/mocks';
import { renderWithThemeProvider } from 'utils/test/test-utils';

import Cart from '.';

jest.mock('./CartProducts', () => () => null);

interface CartHarnessProps {
  initialProduct?: ICartProduct;
}

const CartHarness = ({ initialProduct }: CartHarnessProps) => {
  const { addProduct, openCart } = useCart();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    if (initialProduct) addProduct(initialProduct);
    openCart();
  });

  return (
    <>
      <button type="button" onClick={() => addProduct(mockCartProducts[1])}>
        Add test product
      </button>
      <Cart />
    </>
  );
};

const renderCart = (initialProduct?: ICartProduct) =>
  renderWithThemeProvider(
    <CartProvider>
      <CartHarness initialProduct={initialProduct} />
    </CartProvider>
  );

const enterContactDetails = () => {
  fireEvent.change(screen.getByLabelText(/email/i), {
    target: { value: 'shopper@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/first name/i), {
    target: { value: 'Taylor' },
  });
  fireEvent.change(screen.getByLabelText(/last name/i), {
    target: { value: 'Shopper' },
  });
  fireEvent.change(screen.getByLabelText(/^address$/i), {
    target: { value: '123 Main Street' },
  });
  fireEvent.change(screen.getByLabelText(/^city$/i), {
    target: { value: 'Seattle' },
  });
  fireEvent.change(screen.getByLabelText(/postal code/i), {
    target: { value: '98101' },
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

describe('[components] - Cart checkout integration', () => {
  test('starts checkout and preserves progress when the drawer closes and reopens', () => {
    renderCart(mockCartProducts[0]);

    fireEvent.click(screen.getByRole('button', { name: /checkout/i }));

    expect(
      screen.getByRole('heading', { name: /contact & shipping/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/\$ 10\.90/)).toBeInTheDocument();

    const email = screen.getByLabelText(/email/i);
    fireEvent.change(email, {
      target: { value: 'saved@example.com' },
    });

    fireEvent.click(screen.getByRole('button', { name: /close cart/i }));
    fireEvent.click(screen.getByRole('button', { name: /add test product/i }));
    fireEvent.click(screen.getByRole('button', { name: /open cart/i }));

    expect(screen.getByLabelText(/email/i)).toHaveValue('saved@example.com');
    expect(screen.getByText(/Basic Cactus White T-shirt/)).toBeInTheDocument();
    expect(screen.getByText(/\$ 24\.15/)).toBeInTheDocument();
  });

  test('prevents checkout when the cart is empty', () => {
    renderCart();

    expect(screen.getByRole('button', { name: /checkout/i })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent(/cart is empty/i);
    expect(
      screen.queryByRole('heading', { name: /contact & shipping/i })
    ).not.toBeInTheDocument();
  });

  test('clears the cart only after an approved payment', () => {
    renderCart(mockCartProducts[0]);

    fireEvent.click(screen.getByRole('button', { name: /checkout/i }));
    enterContactDetails();
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));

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
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    fireEvent.click(screen.getByRole('button', { name: /confirm payment/i }));

    expect(screen.getByText(/order confirmed/i)).toBeInTheDocument();
    expect(screen.getByText(/\$ 10\.90/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /back to cart/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/cart is empty/i);
  });

  test('preserves the cart after a declined payment', () => {
    renderCart(mockCartProducts[0]);

    fireEvent.click(screen.getByRole('button', { name: /checkout/i }));
    enterContactDetails();
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    enterPaymentDetails('4000000000000002');
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    fireEvent.click(screen.getByRole('button', { name: /confirm payment/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/payment declined/i);
    fireEvent.click(screen.getByRole('button', { name: /back to cart/i }));

    expect(screen.getByText(/\$ 10\.90/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /checkout/i })).toBeEnabled();
  });
});
