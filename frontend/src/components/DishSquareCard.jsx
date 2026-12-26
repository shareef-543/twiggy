import { getDishPhoto, handleImageFallback } from "../data/foodImages";

const DIET_LABEL = {
  veg: "Veg",
  egg: "Egg",
  nonveg: "Non-veg",
};

function DishSquareCard({
  dish,
  quantity = 0,
  onSelect,
  onAdd,
  onUpdateQuantity,
  showRestaurant = false,
  restaurantOpen = true,
}) {
  const photo = getDishPhoto(dish);
  const dietType = dish.vegType || "veg";
  const spiceLevel = Math.min(5, Math.max(1, Number(dish.spiceLevel) || 1));
  const rating = Number(dish.rating || 0).toFixed(1);
  const price = Number(dish.price || 0).toFixed(0);
  const canOrder = dish.restaurant ? dish.restaurant.isOpen : restaurantOpen;

  function handleActionClick(event, fn) {
    event.stopPropagation();
    fn();
  }

  return (
    <article
      className={`dish-square-card${canOrder ? "" : " is-closed-dish"}`}
      onClick={() => onSelect?.(dish)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect?.(dish);
        }
      }}
      aria-label={`${dish.name}, ₹${price}, ${DIET_LABEL[dietType] || dietType}`}
    >
      <img
        src={photo.src}
        alt={dish.name}
        className="dish-square-image"
        loading="lazy"
        onError={handleImageFallback(photo.fallback)}
      />
      <div className="dish-square-scrim" aria-hidden="true" />

      <div className="dish-square-top">
        <div className="dish-badges-left">
          <span
            className={`fssai-badge ${dietType}`}
            title={DIET_LABEL[dietType] || dietType}
            aria-label={DIET_LABEL[dietType] || dietType}
          >
            <span className="fssai-dot" />
          </span>
          {dish.jainFriendly && <span className="square-pill jain">Jain</span>}
        </div>
        <div className="dish-badges-right">
          <span className="square-pill rating-pill">★ {rating}</span>
        </div>
      </div>

      <div className="dish-square-bottom">
        {showRestaurant && dish.restaurant && (
          <span className="dish-restaurant-tag">
            {dish.restaurant.name}
            {!dish.restaurant.isOpen ? " · Closed" : ""}
          </span>
        )}
        <h3 className="dish-square-title">{dish.name}</h3>
        <div className="dish-square-meta">
          <span>{dish.prepMinutes} min</span>
          <span aria-hidden="true">·</span>
          <span className="spice-text" title={`Spice level ${spiceLevel} of 5`}>
            {"●".repeat(spiceLevel)}
            {"○".repeat(5 - spiceLevel)}
          </span>
          {dish.allergens?.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="allergen-count" title={`Contains: ${dish.allergens.join(", ")}`}>
                {dish.allergens.length} allergen{dish.allergens.length > 1 ? "s" : ""}
              </span>
            </>
          )}
        </div>

        <div className="dish-square-footer">
          <strong className="dish-square-price">₹{price}</strong>
          {quantity > 0 ? (
            <div
              className="qty-stepper"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                aria-label={`Decrease quantity of ${dish.name}`}
                onClick={() => onUpdateQuantity?.(dish, quantity - 1)}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                aria-label={`Increase quantity of ${dish.name}`}
                onClick={() => onUpdateQuantity?.(dish, quantity + 1)}
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="add-square-btn"
              disabled={!canOrder}
              onClick={(event) => handleActionClick(event, () => onAdd?.(dish))}
            >
              {canOrder ? "+ Add" : "Closed"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default DishSquareCard;
