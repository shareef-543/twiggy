import { useState } from "react";
import { getDishPhoto, handleImageFallback } from "../data/foodImages";

const DIET_LABELS = {
  veg: "Vegetarian",
  egg: "Contains Egg",
  nonveg: "Non-Vegetarian",
};

function DishDetailModal({ dish, restaurant, onClose, onAdd, adding }) {
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState("");

  const activeRestaurant = dish.restaurant || restaurant;
  const canOrder = activeRestaurant ? activeRestaurant.isOpen : true;
  const spiceLevel = Math.min(5, Math.max(1, Number(dish.spiceLevel) || 1));
  const unitPrice = Number(dish.price || 0);
  const photo = getDishPhoto({ ...dish, restaurant: activeRestaurant });
  const totalPrice = unitPrice * quantity;

  function handleSubmit(event) {
    event.preventDefault();
    if (!canOrder) return;
    onAdd(dish, quantity, specialInstructions.trim() || undefined);
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="dish-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dish-detail-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close-floating"
          onClick={onClose}
          aria-label="Close dish details"
        >
          ×
        </button>

        <div className="dish-detail-media">
          <img src={photo.src} alt={dish.name} onError={handleImageFallback(photo.fallback)} />
          <div className="dish-detail-media-badges">
            <span className={`fssai-badge ${dish.vegType}`}>
              <span className="fssai-dot" />
            </span>
            {dish.jainFriendly && <span className="square-pill jain">Jain-friendly</span>}
          </div>
        </div>

        <form className="dish-detail-content" onSubmit={handleSubmit}>
          <div className="dish-detail-header">
            {activeRestaurant && (
              <span className="eyebrow">
                {activeRestaurant.name} · {activeRestaurant.city}
              </span>
            )}
            <h2 id="dish-detail-title">{dish.name}</h2>
            <div className="dish-detail-stats">
              <span className="rating">★ {Number(dish.rating).toFixed(1)}</span>
              <span>{DIET_LABELS[dish.vegType] || dish.vegType}</span>
              <span>· {dish.prepMinutes} min prep</span>
            </div>
          </div>

          <div className="dish-detail-grid">
            <div className="info-box">
              <span className="info-label">Spice level</span>
              <div className="spice-bar">
                {[1, 2, 3, 4, 5].map((level) => (
                  <span
                    key={level}
                    className={`spice-segment${level <= spiceLevel ? " active" : ""}`}
                  />
                ))}
                <small>{spiceLevel}/5</small>
              </div>
            </div>
            <div className="info-box">
              <span className="info-label">Allergens</span>
              <div className="allergen-list">
                {dish.allergens?.length ? (
                  dish.allergens.map((allergen) => (
                    <span className="allergen-chip" key={allergen}>
                      {allergen.replace("_", " ")}
                    </span>
                  ))
                ) : (
                  <span className="allergen-none">No listed allergens</span>
                )}
              </div>
            </div>
          </div>

          <label className="instructions-field">
            <span>Special instructions (optional)</span>
            <input
              type="text"
              maxLength={250}
              value={specialInstructions}
              onChange={(event) => setSpecialInstructions(event.target.value)}
              placeholder="e.g., Less spicy, no onion, extra chutney"
            />
          </label>

          <div className="dish-detail-actions">
            <div className="qty-stepper large">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <button
              type="submit"
              className="primary-btn"
              disabled={!canOrder || adding}
            >
              {!canOrder
                ? "Restaurant is closed"
                : adding
                  ? "Adding…"
                  : `Add to cart · ₹${totalPrice.toFixed(0)}`}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default DishDetailModal;
