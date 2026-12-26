import { useEffect, useState } from "react";
import { getDishPhoto, handleImageFallback } from "../data/foodImages";
import { fetchDeliveryLocations } from "../utils/api";

function CartDrawer({
  cart,
  user,
  city,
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
  const [deliveryLocations, setDeliveryLocations] = useState([]);
  const [locationError, setLocationError] = useState("");

  const items = cart?.items || [];
  const cartRestaurants = [
    ...new Map(
      items
        .map((item) => item.dish?.restaurant)
        .filter(Boolean)
        .map((restaurant) => [restaurant.id, restaurant]),
    ).values(),
  ];
  const availableLocations =
    city === "All cities"
      ? deliveryLocations
      : deliveryLocations.filter((location) => location.city === city);
  const selectedLocation = availableLocations.find(
    (location) => location.address === address.trim(),
  );
  const deliveryFee = selectedLocation?.deliveryFee || 0;
  const checkoutTotal = Number(cart?.subtotal || 0) + deliveryFee;

  useEffect(() => {
    let active = true;
    fetchDeliveryLocations()
      .then((data) => {
        if (active) setDeliveryLocations(data.locations || []);
      })
      .catch((error) => {
        if (active) setLocationError(error.message);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (city === "All cities") return;
    const currentLocation = deliveryLocations.find(
      (location) => location.address === address.trim(),
    );
    if (currentLocation && currentLocation.city !== city) {
      setAddress("");
    }
  }, [city, deliveryLocations]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!cart || !confirmed || !selectedLocation) return;
    onCheckout({
      cartId: cart.id,
      deliveryAddress: address.trim(),
      deliveryLatitude: selectedLocation.latitude,
      deliveryLongitude: selectedLocation.longitude,
      deliveryCity: city,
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
              <div>
                <span>Delivery fee</span>
                <span>{selectedLocation ? `₹${deliveryFee}` : "Select location"}</span>
              </div>
              <div className="total-row">
                <strong>Total</strong>
                <strong>₹{selectedLocation ? checkoutTotal.toFixed(0) : Number(cart.subtotal).toFixed(0)}</strong>
              </div>
            </div>

            <form className="checkout-form" onSubmit={handleSubmit}>
              <label className="form-field">
                <span>Delivery address</span>
                <input
                  type="text"
                  required
                  list="delivery-location-options"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Type an available location"
                  aria-invalid={Boolean(address.trim() && !selectedLocation)}
                />
                <datalist id="delivery-location-options">
                  {availableLocations.map((location) => (
                    <option
                      key={location.address}
                      value={location.address}
                      label={`${location.address} · ${location.city}`}
                    />
                  ))}
                </datalist>
                {locationError ? (
                  <small className="form-error">{locationError}</small>
                ) : address.trim() && !selectedLocation ? (
                  <small className="form-error">
                    Choose an available delivery location from the suggestions.
                  </small>
                ) : selectedLocation ? (
                  <small>Available delivery location selected.</small>
                ) : (
                  <small>
                    {city === "All cities"
                      ? "Type to see all available delivery locations."
                      : `Type to see delivery locations in ${city}.`}
                  </small>
                )}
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
                disabled={busy || !confirmed || !selectedLocation}
              >
                {busy
                  ? "Placing order…"
                  : `Place order · ₹${selectedLocation ? checkoutTotal.toFixed(0) : Number(cart.subtotal).toFixed(0)}`}
              </button>
            </form>
          </div>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
