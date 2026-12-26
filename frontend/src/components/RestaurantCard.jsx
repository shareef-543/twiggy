import { getRestaurantPhoto, getCuisineTone, handleImageFallback } from "../data/foodImages";

function formatPriceBand(band) {
  const count = Math.min(3, Math.max(1, Number(band) || 2));
  return "₹".repeat(count);
}

function RestaurantCard({ restaurant, index, onOpen }) {
  const photo = getRestaurantPhoto(restaurant);
  const accent = getCuisineTone(restaurant.cuisine);

  return (
    <article
      className="restaurant-card"
      onClick={() => onOpen(restaurant)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(restaurant);
        }
      }}
    >
      <div className="card-visual" style={{ backgroundColor: accent }}>
        <img
          src={photo.src}
          alt={`${restaurant.name} — ${restaurant.cuisine}`}
          className="card-photo"
          loading="lazy"
          onError={handleImageFallback(photo.fallback)}
        />
        <div className="card-photo-scrim" aria-hidden="true" />
        <span className="card-number">{String(index + 1).padStart(2, "0")}</span>
        <span className={`card-status-pill ${restaurant.isOpen ? "open" : "closed"}`}>
          {restaurant.isOpen ? "Open now" : "Closed"}
        </span>
        <span className="card-cuisine-pill">{restaurant.cuisine}</span>
      </div>

      <div className="card-body">
        <div className="card-title-row">
          <h3>{restaurant.name}</h3>
          <span className="rating">★ {Number(restaurant.rating).toFixed(1)}</span>
        </div>
        <p className="card-meta">
          {restaurant.city} · {restaurant.openHours} · {formatPriceBand(restaurant.priceBand)}
        </p>
        <div className="card-footer">
          <span className="card-id">{restaurant.id}</span>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpen(restaurant);
            }}
          >
            View menu <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default RestaurantCard;
