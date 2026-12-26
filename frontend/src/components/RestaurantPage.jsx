import { useMemo, useState } from "react";
import { getRestaurantPhoto, getCuisineTone, handleImageFallback } from "../data/foodImages";
import DishSquareCard from "./DishSquareCard";

function formatPriceBand(band) {
  const count = Math.min(3, Math.max(1, Number(band) || 2));
  return "₹".repeat(count);
}

function RestaurantPage({
  restaurant,
  dishes,
  loading,
  error,
  cartQtyByDish,
  onBack,
  onSelectDish,
  onAddDish,
  onUpdateQuantity,
}) {
  const [search, setSearch] = useState("");
  const [diet, setDiet] = useState("all");
  const [jainOnly, setJainOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("popular");

  const filteredDishes = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = dishes.filter((dish) => {
      if (diet !== "all" && dish.vegType !== diet) return false;
      if (jainOnly && !dish.jainFriendly) return false;
      if (maxPrice && Number(dish.price) > Number(maxPrice)) return false;
      if (query && !dish.name.toLowerCase().includes(query)) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "fast") {
      sorted.sort((a, b) => Number(a.prepMinutes) - Number(b.prepMinutes));
    } else {
      sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    }
    return sorted;
  }, [dishes, search, diet, jainOnly, maxPrice, sortBy]);

  const coverPhoto = getRestaurantPhoto(restaurant);
  const accent = getCuisineTone(restaurant.cuisine);

  return (
    <section className="restaurant-page" id="restaurant-detail">
      <button type="button" className="back-link" onClick={onBack}>
        <span aria-hidden="true">←</span> All restaurants
      </button>

      <div className="restaurant-hero" style={{ backgroundColor: accent }}>
        <img
          src={coverPhoto.src}
          alt={restaurant.name}
          className="restaurant-hero-image"
          onError={handleImageFallback(coverPhoto.fallback)}
        />
        <div className="restaurant-hero-scrim" aria-hidden="true" />
        <div className="restaurant-hero-content">
          <div className="restaurant-hero-badges">
            <span className="square-pill light">{restaurant.cuisine}</span>
            <span className={`card-status-pill ${restaurant.isOpen ? "open" : "closed"}`}>
              {restaurant.isOpen ? "Open now" : "Closed"}
            </span>
          </div>
          <h1>{restaurant.name}</h1>
          <p className="restaurant-hero-meta">
            {restaurant.city} · {restaurant.openHours} · {formatPriceBand(restaurant.priceBand)} · ★ {Number(restaurant.rating).toFixed(1)}
          </p>
        </div>
      </div>

      {!restaurant.isOpen && (
        <div className="notice-banner">
          This restaurant is currently closed and cannot accept new orders. You can still browse its full square menu below.
        </div>
      )}

      <div className="filter-bar">
        <label className="filter-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search menu dishes..."
            aria-label="Search menu dishes"
          />
        </label>

        <div className="filter-pills" role="group" aria-label="Dietary preference">
          {[
            { value: "all", label: "All" },
            { value: "veg", label: "Veg" },
            { value: "egg", label: "Egg" },
            { value: "nonveg", label: "Non-veg" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              className={`filter-pill${diet === option.value ? " active" : ""}`}
              onClick={() => setDiet(option.value)}
            >
              {option.label}
            </button>
          ))}
          <button
            type="button"
            className={`filter-pill jain-pill${jainOnly ? " active" : ""}`}
            onClick={() => setJainOnly((prev) => !prev)}
          >
            Jain-friendly
          </button>
        </div>

        <div className="filter-controls">
          <select
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            aria-label="Maximum price"
          >
            <option value="">Any price</option>
            <option value="200">Under ₹200</option>
            <option value="300">Under ₹300</option>
            <option value="400">Under ₹400</option>
            <option value="500">Under ₹500</option>
          </select>

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Sort dishes"
          >
            <option value="popular">Top rated</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
            <option value="fast">Fastest prep</option>
          </select>
        </div>
      </div>

      <div className="section-heading compact">
        <div>
          <span className="eyebrow">Square menu</span>
          <h2>{restaurant.name} dishes</h2>
        </div>
        <span className="result-count">{filteredDishes.length} dishes</span>
      </div>

      {error && <div className="message error">{error}</div>}
      {loading ? (
        <div className="dish-square-grid">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
            <div className="skeleton square-skeleton" key={item} />
          ))}
        </div>
      ) : filteredDishes.length ? (
        <div className="dish-square-grid">
          {filteredDishes.map((dish) => (
            <DishSquareCard
              key={dish.id}
              dish={{ ...dish, restaurant }}
              quantity={cartQtyByDish[dish.id] || 0}
              restaurantOpen={restaurant.isOpen}
              onSelect={onSelectDish}
              onAdd={onAddDish}
              onUpdateQuantity={onUpdateQuantity}
            />
          ))}
        </div>
      ) : (
        <div className="message">No dishes match your current filters.</div>
      )}
    </section>
  );
}

export default RestaurantPage;
