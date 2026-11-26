import { screen, fireEvent } from '@testing-library/react';
import { renderWithThemeProvider } from 'utils/test/test-utils';

import Cart from '.';

jest.mock('contexts/cart-context', () => ({
  useCart: jest.fn(() => ({
    products: [],
    total: {
      productQuantity: 0,
      installments: 0,
      totalPrice: 0,
      currencyId: 'USD',
      currencyFormat: '$',
    },
    isOpen: true,
    openCart: jest.fn(),
    closeCart: jest.fn(),
    updateCartTotal: jest.fn(),
    setProducts: jest.fn(),
  })),
}));

describe('[components] - Cart checkout integration', () => {
  test('starts checkout flow when clicking Checkout with items', () => {
    const { useCart } = require('contexts/cart-context');

    // Force cart to have items for this test.
    (useCart as jest.Mock).mockReturnValue({
      // Keep products empty to avoid requiring product image assets in this integration test.
      products: [],
      total: {
        productQuantity: 1,
        installments: 0,
        totalPrice: 10,
        currencyId: 'USD',
        currencyFormat: '$',
      },
      isOpen: true,
      openCart: jest.fn(),
      closeCart: jest.fn(),
      updateCartTotal: jest.fn(),
      setProducts: jest.fn(),
    });

    const view = renderWithThemeProvider(<Cart />);

    fireEvent.click(screen.getByRole('button', { name: /checkout/i }));

    expect(screen.getByText(/^checkout$/i)).toBeInTheDocument();
    expect(screen.getByText(/contact & shipping/i)).toBeInTheDocument();

    view.unmount();
  });
});
