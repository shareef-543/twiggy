import { useEffect, useState } from "react";
import { fetchDishes } from "../utils/api";
import DishSquareCard from "./DishSquareCard";

const ALLERGEN_OPTIONS = ["peanut", "dairy", "gluten", "tree_nut", "soy", "sesame", "shellfish", "egg"];
const CUISINES = [
  "All cuisines",
  "Biryani",
  "Chinese",
  "Desserts",
  "Healthy",
  "North Indian",
  "Seafood",
  "South Indian",
  "Street Food",
];

function DishesPage({
  city,
  initialQuery = "",
  cartQtyByDish,
  onSelectDish,
  onAddDish,
  onUpdateQuantity,
}) {
  const [query, setQuery] = useState(initialQuery);
  const [cuisine, setCuisine] = useState("All cuisines");
  const [diet, setDiet] = useState("all");
  const [jainFriendly, setJainFriendly] = useState(false);
  const [spiceLevel, setSpiceLevel] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [excludedAllergens, setExcludedAllergens] = useState([]);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setQuery(initialQuery);
    setPage(1);
  }, [initialQuery]);

  useEffect(() => {
    setPage(1);
  }, [city, cuisine, diet, jainFriendly, spiceLevel, maxPrice, excludedAllergens]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const result = await fetchDishes({
          city,
          cuisine,
          diet,
          jainFriendly,
          spiceLevel: spiceLevel || undefined,
          maxPrice: maxPrice || undefined,
          allergens: excludedAllergens,
          q: query,
          page,
          limit: 24,
        });
        if (active) {
          setItems(result.items || []);
          setPagination(result.pagination || { page: 1, pages: 1, total: 0 });
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [city, cuisine, diet, jainFriendly, spiceLevel, maxPrice, excludedAllergens, query, page]);

  function toggleAllergen(allergen) {
    setExcludedAllergens((prev) =>
      prev.includes(allergen)
        ? prev.filter((item) => item !== allergen)
        : [...prev, allergen],
    );
  }

  function resetFilters() {
    setQuery("");
    setCuisine("All cuisines");
    setDiet("all");
    setJainFriendly(false);
    setSpiceLevel("");
    setMaxPrice("");
    setExcludedAllergens([]);
    setPage(1);
  }

  return (
    <section className="dishes-section" id="dishes">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Square dish gallery</span>
          <h2>{city === "All cities" ? "Discover every dish" : `Dishes in ${city}`}</h2>
        </div>
        <span className="result-count">{pagination.total.toLocaleString()} dishes</span>
      </div>

      <div className="dishes-filter-panel">
        <div className="filter-bar">
          <label className="filter-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search dosa, biryani, paneer, brownie..."
              aria-label="Search dishes"
            />
          </label>

          <div className="filter-controls">
            <select
              value={cuisine}
              onChange={(event) => setCuisine(event.target.value)}
              aria-label="Filter by cuisine"
            >
              {CUISINES.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <select
              value={spiceLevel}
              onChange={(event) => setSpiceLevel(event.target.value)}
              aria-label="Spice level"
            >
              <option value="">Any spice</option>
              <option value="1">Spice 1 (Mild)</option>
              <option value="2">Spice 2 (Light)</option>
              <option value="3">Spice 3 (Medium)</option>
              <option value="4">Spice 4 (Hot)</option>
              <option value="5">Spice 5 (Fiery)</option>
            </select>

            <select
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              aria-label="Maximum price"
            >
              <option value="">Any budget</option>
              <option value="180">Under ₹180</option>
              <option value="250">Under ₹250</option>
              <option value="350">Under ₹350</option>
              <option value="500">Under ₹500</option>
            </select>
          </div>
        </div>

        <div className="filter-secondary-row">
          <div className="filter-pills" role="group" aria-label="Diet filter">
            {[
              { value: "all", label: "All diets" },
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
              className={`filter-pill jain-pill${jainFriendly ? " active" : ""}`}
              onClick={() => setJainFriendly((prev) => !prev)}
            >
              Jain-friendly
            </button>
          </div>

          <button type="button" className="reset-link" onClick={resetFilters}>
            Reset filters
          </button>
        </div>

        <div className="allergen-filter-row">
          <span className="allergen-filter-label">Exclude allergens:</span>
          <div className="allergen-chips-wrap">
            {ALLERGEN_OPTIONS.map((allergen) => {
              const active = excludedAllergens.includes(allergen);
              return (
                <button
                  key={allergen}
                  type="button"
                  className={`allergen-toggle${active ? " active" : ""}`}
                  onClick={() => toggleAllergen(allergen)}
                >
                  {active ? "× " : ""}{allergen.replace("_", " ")}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {error && <div className="message error">{error}</div>}
      {loading ? (
        <div className="dish-square-grid">
          {Array.from({ length: 12 }, (_, i) => (
            <div className="skeleton square-skeleton" key={i} />
          ))}
        </div>
      ) : items.length ? (
        <>
          <div className="dish-square-grid">
            {items.map((dish) => (
              <DishSquareCard
                key={dish.id}
                dish={dish}
                showRestaurant
                quantity={cartQtyByDish[dish.id] || 0}
                onSelect={onSelectDish}
                onAdd={onAddDish}
                onUpdateQuantity={onUpdateQuantity}
              />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="pagination-bar">
              <button
                type="button"
                className="secondary-btn"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                ← Previous
              </button>
              <span>
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                type="button"
                className="secondary-btn"
                disabled={page >= pagination.pages}
                onClick={() => {
                  setPage((p) => Math.min(pagination.pages, p + 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Next →
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="message">
          No dishes match your filters. Try relaxing your budget, spice level, or allergen exclusions.
        </div>
      )}
    </section>
  );
}

export default DishesPage;
