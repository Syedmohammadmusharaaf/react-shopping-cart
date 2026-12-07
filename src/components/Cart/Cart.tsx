import { useState } from 'react';
import formatPrice from 'utils/formatPrice';
import CartProducts from './CartProducts';
import { useCart } from 'contexts/cart-context';
import CheckoutFlow from 'components/Checkout/CheckoutFlow';
import { CheckoutPanel } from 'components/Checkout/style';

import * as S from './style';

const Cart = () => {
  const [isCheckoutStarted, setIsCheckoutStarted] = useState(false);
  const { products, total, isOpen, openCart, closeCart, clearCart } = useCart();
  const hasItems = products.length > 0 && total.productQuantity > 0;

  const handleToggleCart = (isOpen: boolean) => () =>
    isOpen ? closeCart() : openCart();

  const startCheckout = () => {
    if (hasItems) setIsCheckoutStarted(true);
  };

  return (
    <S.Container isOpen={isOpen}>
      <S.CartButton
        aria-label={isOpen ? 'Close cart' : 'Open cart'}
        aria-expanded={isOpen}
        onClick={handleToggleCart(isOpen)}
      >
        {isOpen ? (
          <span aria-hidden="true">X</span>
        ) : (
          <S.CartIcon>
            <S.CartQuantity title="Products in cart quantity">
              {total.productQuantity}
            </S.CartQuantity>
          </S.CartIcon>
        )}
      </S.CartButton>

      {isOpen && !isCheckoutStarted && (
        <S.CartContent>
          <S.CartContentHeader>
            <S.CartIcon large>
              <S.CartQuantity>{total.productQuantity}</S.CartQuantity>
            </S.CartIcon>
            <S.HeaderTitle>Cart</S.HeaderTitle>
          </S.CartContentHeader>

          <CartProducts products={products} />

          <S.CartFooter>
            <S.Sub>SUBTOTAL</S.Sub>
            <S.SubPrice>
              <S.SubPriceValue>{`${total.currencyFormat} ${formatPrice(
                total.totalPrice,
                total.currencyId
              )}`}</S.SubPriceValue>
              <S.SubPriceInstallment>
                {total.installments ? (
                  <span>
                    {`OR UP TO ${total.installments} x ${
                      total.currencyFormat
                    } ${formatPrice(
                      total.totalPrice / total.installments,
                      total.currencyId
                    )}`}
                  </span>
                ) : null}
              </S.SubPriceInstallment>
            </S.SubPrice>
            {!hasItems ? <p role="status">Your cart is empty.</p> : null}
            <S.CheckoutButton
              onClick={startCheckout}
              disabled={!hasItems}
              autoFocus
            >
              Checkout
            </S.CheckoutButton>
          </S.CartFooter>
        </S.CartContent>
      )}

      {isCheckoutStarted ? (
        <CheckoutPanel isVisible={isOpen} aria-hidden={!isOpen}>
          <CheckoutFlow
            products={products}
            total={total}
            onApprovedClearCart={clearCart}
            onCancel={() => setIsCheckoutStarted(false)}
          />
        </CheckoutPanel>
      ) : null}
    </S.Container>
  );
};

export default Cart;
