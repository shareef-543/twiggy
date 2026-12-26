import { useState } from "react";
import { getDishPhoto, handleImageFallback } from "../data/foodImages";

const CITY_COORDS = {
  Bengaluru: { lat: 12.9784, lng: 77.6408 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Delhi: { lat: 28.6139, lng: 77.209 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Pune: { lat: 18.5204, lng: 73.8567 },
};

function CartDrawer({
  cart,
  user,
  busy,
  error,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
  onOpenAuth,
}) {
  const [address, setAddress] = useState(user?.deliveryAddress || "");
  const [confirmed, setConfirmed] = useState(false);

  const items = cart?.items || [];
  const cartRestaurants = [
    ...new Map(
      items
        .map((item) => item.dish?.restaurant)
        .filter(Boolean)
        .map((restaurant) => [restaurant.id, restaurant]),
    ).values(),
  ];
  const defaultCoords = CITY_COORDS[cart?.restaurant?.city || user?.city] || CITY_COORDS.Bengaluru;

  function handleSubmit(event) {
    event.preventDefault();
    if (!cart || !confirmed || !address.trim()) return;
    onCheckout({
      cartId: cart.id,
      deliveryAddress: address.trim(),
      deliveryLatitude: Number(user?.latitude) || defaultCoords.lat,
      deliveryLongitude: Number(user?.longitude) || defaultCoords.lng,
      confirmed: true,
    });
  }

  return (
    <div className="drawer-backdrop" role="presentation" onMouseDown={onClose}>
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="drawer-header">
          <div>
            <span className="eyebrow">Your order</span>
            <h2>Cart {items.length > 0 ? `(${items.reduce((sum, i) => sum + i.quantity, 0)})` : ""}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close cart">×</button>
        </header>

        {!user ? (
          <div className="drawer-empty">
            <p>Sign in to save dishes to your cart, check out, and track live ETA.</p>
            <button type="button" className="primary-btn" onClick={onOpenAuth}>
              Sign in / Sign up
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="drawer-empty">
            <p>Your cart is empty. Pick a restaurant or browse the square dish gallery to add a meal.</p>
            <button type="button" className="secondary-btn" onClick={onClose}>
              Browse menu
            </button>
          </div>
        ) : (
          <div className="drawer-body">
            {error && <div className="message error inline">{error}</div>}

            <div className="cart-restaurant-banner">
              <div>
                <strong>
                  {cartRestaurants.length > 1
                    ? "Multiple restaurants"
                    : cartRestaurants[0]?.name || cart.restaurant?.name}
                </strong>
                <span>
                  {cartRestaurants.length > 1
                    ? `${cartRestaurants.length} restaurants in this order`
                    : `${cartRestaurants[0]?.city || cart.restaurant?.city} · ${cartRestaurants[0]?.cuisine || cart.restaurant?.cuisine}`}
                </span>
              </div>
              <button type="button" className="reset-link" onClick={onClearCart} disabled={busy}>
                Clear
              </button>
            </div>

            <div className="cart-items-list">
              {items.map((item) => {
                const photo = getDishPhoto({
                  ...item.dish,
                  restaurant: item.dish?.restaurant || cart.restaurant,
                });
                return (
                <div className="cart-item" key={item.id}>
                  <img
                    src={photo.src}
                    alt={item.dish?.name || "Dish"}
                    className="cart-item-thumb"
                    onError={handleImageFallback(photo.fallback)}
                  />
                  <div className="cart-item-info">
                    <div className="cart-item-head">
                      <h4>{item.dish?.name || item.dishId}</h4>
                      <button
                        type="button"
                        className="remove-item-btn"
                        aria-label={`Remove ${item.dish?.name || "item"}`}
                        disabled={busy}
                        onClick={() => onRemoveItem(item.id)}
                      >
                        ×
                      </button>
                    </div>
                    {item.specialInstructions && (
                      <p className="cart-item-note">“{item.specialInstructions}”</p>
                    )}
                    <div className="cart-item-bottom">
                      <strong>₹{Number(item.totalPrice).toFixed(0)}</strong>
                      <div className="qty-stepper compact">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            item.quantity <= 1
                              ? onRemoveItem(item.id)
                              : onUpdateQuantity(item.id, item.quantity - 1)
                          }
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>

            <div className="cart-totals">
              <div><span>Subtotal</span><span>₹{Number(cart.subtotal).toFixed(0)}</span></div>
              <div><span>Delivery fee</span><span>₹{Number(cart.deliveryFee).toFixed(0)}</span></div>
              <div className="total-row">
                <strong>Total</strong>
                <strong>₹{Number(cart.totalAmount).toFixed(0)}</strong>
              </div>
            </div>

            <form className="checkout-form" onSubmit={handleSubmit}>
              <label className="form-field">
                <span>Delivery address</span>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Indiranagar, Bengaluru"
                />
              </label>

              <label className="confirm-check">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(event) => setConfirmed(event.target.checked)}
                />
                <span>I confirm this order and delivery address.</span>
              </label>

              <button
                type="submit"
                className="primary-btn full"
                disabled={busy || !confirmed || !address.trim()}
              >
                {busy ? "Placing order…" : `Place order · ₹${Number(cart.totalAmount).toFixed(0)}`}
              </button>
            </form>
          </div>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
