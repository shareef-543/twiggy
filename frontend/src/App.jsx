import { useEffect, useMemo, useState } from "react";
import {
  addToCart,
  checkoutOrder,
  clearCart,
  fetchAllRestaurants,
  fetchCart,
  fetchDishes,
  fetchRestaurantMenu,
  getStoredAuth,
  removeCartItem,
  setStoredAuth,
  updateCartItem,
} from "./utils/api";
import RestaurantCard from "./components/RestaurantCard";
import RestaurantPage from "./components/RestaurantPage";
import DishesPage from "./components/DishesPage";
import DishSquareCard from "./components/DishSquareCard";
import DishDetailModal from "./components/DishDetailModal";
import CartDrawer from "./components/CartDrawer";
import AuthModal from "./components/AuthModal";
import OrdersModal from "./components/OrdersModal";
import AiAssistant from "./components/AiAssistant";
import { getLocalImageUrl } from "./data/foodImages";

const CITIES = ["All cities", "Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"];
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

function App() {
  const initialAuth = getStoredAuth();
  const [token, setToken] = useState(initialAuth.token);
  const [user, setUser] = useState(initialAuth.user);

  const [view, setView] = useState("restaurants"); // "restaurants" | "dishes" | "restaurant"
  const [city, setCity] = useState("All cities");
  const [cuisineFilter, setCuisineFilter] = useState("All cuisines");
  const [openOnly, setOpenOnly] = useState(false);
  const [sortRestaurants, setSortRestaurants] = useState("rating");
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(24);

  const [restaurants, setRestaurants] = useState([]);
  const [restaurantsLoading, setRestaurantsLoading] = useState(true);
  const [restaurantsError, setRestaurantsError] = useState("");

  const [featuredDishes, setFeaturedDishes] = useState([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);

  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [menuDishes, setMenuDishes] = useState([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuError, setMenuError] = useState("");

  const [selectedDish, setSelectedDish] = useState(null);

  const [cart, setCart] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartBusy, setCartBusy] = useState(false);
  const [cartError, setCartError] = useState("");

  const [authOpen, setAuthOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState("");
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [toast, setToast] = useState("");

  function showToast(message) {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? "" : current));
    }, 3200);
  }

  useEffect(() => {
    let active = true;
    async function loadRestaurants() {
      setRestaurantsLoading(true);
      setRestaurantsError("");
      try {
        const items = await fetchAllRestaurants({
          city,
          cuisine: cuisineFilter,
          isOpen: openOnly ? true : undefined,
        });
        if (active) setRestaurants(items);
      } catch (err) {
        if (active) setRestaurantsError(err.message);
      } finally {
        if (active) setRestaurantsLoading(false);
      }
    }
    loadRestaurants();
    return () => {
      active = false;
    };
  }, [city, cuisineFilter, openOnly]);

  useEffect(() => {
    let active = true;
    async function loadFeatured() {
      setFeaturedLoading(true);
      try {
        const data = await fetchDishes({ city, limit: 8, page: 1 });
        if (active) setFeaturedDishes(data.items || []);
      } catch {
        if (active) setFeaturedDishes([]);
      } finally {
        if (active) setFeaturedLoading(false);
      }
    }
    loadFeatured();
    return () => {
      active = false;
    };
  }, [city]);

  useEffect(() => {
    if (!token || !user) {
      setCart(null);
      return;
    }
    let active = true;
    fetchCart(user.id, token)
      .then((data) => {
        if (active) setCart(data.cart || null);
      })
      .catch(() => {
        if (active) setCart(null);
      });
    return () => {
      active = false;
    };
  }, [token, user]);

  useEffect(() => {
    setVisibleCount(24);
  }, [city, cuisineFilter, openOnly, search, sortRestaurants]);

  const filteredRestaurants = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = query
      ? restaurants.filter((restaurant) =>
          [restaurant.name, restaurant.cuisine, restaurant.city, restaurant.id]
            .join(" ")
            .toLowerCase()
            .includes(query),
        )
      : restaurants;

    const sorted = [...list];
    if (sortRestaurants === "rating") {
      sorted.sort((a, b) => Number(b.rating) - Number(a.rating) || a.id.localeCompare(b.id));
    } else if (sortRestaurants === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => a.id.localeCompare(b.id));
    }
    return sorted;
  }, [restaurants, search, sortRestaurants]);

  const visibleRestaurants = useMemo(
    () => filteredRestaurants.slice(0, visibleCount),
    [filteredRestaurants, visibleCount],
  );

  const cartItems = cart?.items || [];
  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );
  const cartQtyByDish = useMemo(() => {
    const map = {};
    for (const item of cartItems) {
      map[item.dishId] = item.quantity;
    }
    return map;
  }, [cartItems]);
  const cartItemByDish = useMemo(() => {
    const map = {};
    for (const item of cartItems) {
      map[item.dishId] = item;
    }
    return map;
  }, [cartItems]);

  async function openRestaurantPage(restaurant) {
    setSelectedRestaurant(restaurant);
    setView("restaurant");
    setMenuDishes([]);
    setMenuLoading(true);
    setMenuError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const fullRestaurant = await fetchRestaurantMenu(restaurant.id);
      setSelectedRestaurant(fullRestaurant);
      setMenuDishes(fullRestaurant.dishes || []);
    } catch (err) {
      setMenuError(err.message);
    } finally {
      setMenuLoading(false);
    }
  }

  function goToRestaurants() {
    setView("restaurants");
    setSelectedRestaurant(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goToDishes() {
    setView("dishes");
    setSelectedRestaurant(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAuthSuccess(newToken, newUser) {
    setStoredAuth(newToken, newUser);
    setToken(newToken);
    setUser(newUser);
    setAuthOpen(false);
    setAuthNotice("");
    showToast(`Signed in as ${newUser.name}`);
  }

  function handleLogout() {
    setStoredAuth(null, null);
    setToken(null);
    setUser(null);
    setCart(null);
    showToast("Signed out");
  }

  function requireAuth(message) {
    setAuthNotice(message);
    setAuthOpen(true);
  }

  async function handleAddDish(dish, quantity = 1, specialInstructions) {
    if (!token || !user) {
      requireAuth("Sign in to add dishes to your cart and place orders.");
      return;
    }
    const restaurantId = dish.restaurantId || dish.restaurant?.id || selectedRestaurant?.id;
    if (!restaurantId) return;

    setCartBusy(true);
    setCartError("");
    try {
      const data = await addToCart(
        {
          restaurantId,
          dishId: dish.id,
          quantity,
          ...(specialInstructions ? { specialInstructions } : {}),
        },
        token,
      );
      setCart(data.cart);
      setSelectedDish(null);
      showToast(`Added ${dish.name} to cart`);
    } catch (err) {
      setCartError(err.message);
      setCartOpen(true);
    } finally {
      setCartBusy(false);
    }
  }

  async function handleUpdateDishQuantity(dish, nextQty) {
    const existingItem = cartItemByDish[dish.id];
    if (!existingItem || !token) return;
    if (nextQty <= 0) {
      await handleRemoveCartItem(existingItem.id);
    } else {
      await handleUpdateCartItem(existingItem.id, nextQty);
    }
  }

  async function handleUpdateCartItem(itemId, quantity) {
    setCartBusy(true);
    setCartError("");
    try {
      const data = await updateCartItem({ itemId, quantity }, token);
      setCart(data.cart);
    } catch (err) {
      setCartError(err.message);
    } finally {
      setCartBusy(false);
    }
  }

  async function handleRemoveCartItem(itemId) {
    setCartBusy(true);
    setCartError("");
    try {
      const data = await removeCartItem(itemId, token);
      setCart(data.cart);
    } catch (err) {
      setCartError(err.message);
    } finally {
      setCartBusy(false);
    }
  }

  async function handleClearCart() {
    if (!user || !token) return;
    setCartBusy(true);
    setCartError("");
    try {
      await clearCart(user.id, token);
      setCart(null);
      showToast("Cart cleared");
    } catch (err) {
      setCartError(err.message);
    } finally {
      setCartBusy(false);
    }
  }

  async function handleCheckout(payload) {
    setCartBusy(true);
    setCartError("");
    try {
      const data = await checkoutOrder(payload, token);
      setCart(null);
      setCartOpen(false);
      setOrdersOpen(true);
      showToast(`Order ${data.order.orderNumber} placed — confirm to finalize!`);
    } catch (err) {
      setCartError(err.message);
    } finally {
      setCartBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={goToRestaurants}>
          <img
            className="brand-mark"
            src={getLocalImageUrl("/logo-mark.svg")}
            alt="Twiggy Genie"
          />
          <span>Twiggy <strong>Genie</strong></span>
        </button>

        <nav aria-label="Main navigation">
          <button
            type="button"
            className={`nav-btn${view === "restaurants" || view === "restaurant" ? " active" : ""}`}
            onClick={goToRestaurants}
          >
            Restaurants
          </button>
          <button
            type="button"
            className={`nav-btn${view === "dishes" ? " active" : ""}`}
            onClick={goToDishes}
          >
            Dishes
          </button>
          <a href="#how-it-works">How it works</a>
        </nav>

        <div className="topbar-actions">
          {user ? (
            <>
              <button
                type="button"
                className="header-pill"
                onClick={() => setOrdersOpen(true)}
              >
                Orders
              </button>
              <button
                type="button"
                className="header-pill ghost"
                onClick={handleLogout}
                title={`Signed in as ${user.email}`}
              >
                {user.name.split(" ")[0]} · Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              className="header-pill"
              onClick={() => {
                setAuthNotice("");
                setAuthOpen(true);
              }}
            >
              Sign in
            </button>
          )}
          <button
            type="button"
            className="cart-trigger"
            onClick={() => setCartOpen(true)}
            aria-label={`Open cart, ${cartCount} items`}
          >
            Cart {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        </div>
      </header>

      <main>
        {view === "restaurant" && selectedRestaurant ? (
          <RestaurantPage
            restaurant={selectedRestaurant}
            dishes={menuDishes}
            loading={menuLoading}
            error={menuError}
            cartQtyByDish={cartQtyByDish}
            onBack={goToRestaurants}
            onSelectDish={setSelectedDish}
            onAddDish={(dish) => handleAddDish(dish, 1)}
            onUpdateQuantity={handleUpdateDishQuantity}
          />
        ) : (
          <>
            <section className="hero">
              <div className="hero-copy">
                <span className="eyebrow">AI-powered food discovery</span>
                <h1>
                  Good food.
                  <br />
                  <em>Found for you.</em>
                </h1>
                <p>
                  Browse 120 restaurants and 3,000 square-card dishes with photos, dietary filters, spice levels, and live ETA ordering.
                </p>
                <div className="search-panel">
                  <label className="search-field">
                    <span aria-hidden="true">⌕</span>
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder={
                        view === "dishes"
                          ? "Search dosa, biryani, paneer..."
                          : "Search restaurant or cuisine..."
                      }
                      aria-label="Search restaurants or dishes"
                    />
                  </label>
                  <label className="city-field">
                    <span>Delivery city</span>
                    <select value={city} onChange={(event) => setCity(event.target.value)}>
                      {CITIES.map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              <div className="hero-art" aria-hidden="true">
                <div className="orb orb-one" />
                <div className="orb orb-two" />
                <div className="plate">
                  <img
                    src={getLocalImageUrl("/images/biryani.jpg")}
                    alt=""
                    className="hero-plate-photo"
                  />
                </div>
                <div className="floating-chip chip-one">120 Restaurants</div>
                <div className="floating-chip chip-two">Jain &amp; Veg Ready</div>
              </div>
            </section>

            <section className="stats" aria-label="Platform statistics">
              <div><strong>120</strong><span>Restaurants</span></div>
              <div><strong>3,000</strong><span>Dishes with photos</span></div>
              <div><strong>6</strong><span>Indian cities</span></div>
              <div><strong>40</strong><span>Customer intents</span></div>
            </section>

            <div className="view-switcher-wrap">
              <div className="view-switcher" role="tablist" aria-label="Browse view">
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "restaurants"}
                  className={view === "restaurants" ? "active" : ""}
                  onClick={goToRestaurants}
                >
                  Restaurants
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "dishes"}
                  className={view === "dishes" ? "active" : ""}
                  onClick={goToDishes}
                >
                  Dishes (Square view)
                </button>
              </div>
            </div>

            {view === "dishes" ? (
              <DishesPage
                city={city}
                initialQuery={search}
                cartQtyByDish={cartQtyByDish}
                onSelectDish={setSelectedDish}
                onAddDish={(dish) => handleAddDish(dish, 1)}
                onUpdateQuantity={handleUpdateDishQuantity}
              />
            ) : (
              <>
                <section className="restaurants-section" id="restaurants">
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">Explore nearby</span>
                      <h2>
                        {city === "All cities"
                          ? "Restaurants worth discovering"
                          : `Restaurants in ${city}`}
                      </h2>
                    </div>
                    <span className="result-count">
                      Showing {visibleRestaurants.length} of {filteredRestaurants.length}
                    </span>
                  </div>

                  <div className="restaurant-filters">
                    <div className="filter-pills scroll-pills" role="group" aria-label="Filter by cuisine">
                      {CUISINES.map((item) => (
                        <button
                          key={item}
                          type="button"
                          className={`filter-pill${cuisineFilter === item ? " active" : ""}`}
                          onClick={() => setCuisineFilter(item)}
                        >
                          {item}
                        </button>
                      ))}
                    </div>

                    <div className="filter-controls">
                      <button
                        type="button"
                        className={`filter-pill open-pill${openOnly ? " active" : ""}`}
                        onClick={() => setOpenOnly((prev) => !prev)}
                      >
                        Open now
                      </button>
                      <select
                        value={sortRestaurants}
                        onChange={(event) => setSortRestaurants(event.target.value)}
                        aria-label="Sort restaurants"
                      >
                        <option value="rating">Top rated</option>
                        <option value="featured">Default order</option>
                        <option value="name">Name (A–Z)</option>
                      </select>
                    </div>
                  </div>

                  {restaurantsError && <div className="message error">{restaurantsError}</div>}
                  {restaurantsLoading ? (
                    <div className="loading-grid">
                      {[1, 2, 3, 4, 5, 6].map((item) => (
                        <div className="skeleton" key={item} />
                      ))}
                    </div>
                  ) : visibleRestaurants.length ? (
                    <>
                      <div className="restaurant-grid">
                        {visibleRestaurants.map((restaurant, index) => (
                          <RestaurantCard
                            key={restaurant.id}
                            restaurant={restaurant}
                            index={index}
                            onOpen={openRestaurantPage}
                          />
                        ))}
                      </div>

                      {filteredRestaurants.length > visibleCount && (
                        <div className="load-more-row">
                          <button
                            type="button"
                            className="secondary-btn"
                            onClick={() => setVisibleCount((c) => c + 24)}
                          >
                            Show more restaurants ({filteredRestaurants.length - visibleCount} remaining)
                          </button>
                          <button
                            type="button"
                            className="reset-link"
                            onClick={() => setVisibleCount(filteredRestaurants.length)}
                          >
                            Show all {filteredRestaurants.length}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="message">No restaurants match your search and filters.</div>
                  )}
                </section>

                <section className="featured-dishes-section" id="featured-dishes">
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">Square dish model</span>
                      <h2>
                        {city === "All cities" ? "Top-rated dishes" : `Popular dishes in ${city}`}
                      </h2>
                    </div>
                    <button type="button" className="text-cta" onClick={goToDishes}>
                      View all dishes <span aria-hidden="true">→</span>
                    </button>
                  </div>

                  {featuredLoading ? (
                    <div className="dish-square-grid">
                      {[1, 2, 3, 4].map((item) => (
                        <div className="skeleton square-skeleton" key={item} />
                      ))}
                    </div>
                  ) : (
                    <div className="dish-square-grid">
                      {featuredDishes.map((dish) => (
                        <DishSquareCard
                          key={dish.id}
                          dish={dish}
                          showRestaurant
                          quantity={cartQtyByDish[dish.id] || 0}
                          onSelect={setSelectedDish}
                          onAdd={(target) => handleAddDish(target, 1)}
                          onUpdateQuantity={handleUpdateDishQuantity}
                        />
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        )}

        <section className="how-section" id="how-it-works">
          <span className="eyebrow">Simple by design</span>
          <h2>A smarter way to choose dinner</h2>
          <div className="steps">
            <div>
              <span>01</span>
              <h3>Tell us your taste</h3>
              <p>Filter by city, cuisine, diet, Jain-friendly options, allergens, spice level, and budget.</p>
            </div>
            <div>
              <span>02</span>
              <h3>Explore visually</h3>
              <p>Browse every restaurant on the page and scan dishes effortlessly in crisp square photo cards.</p>
            </div>
            <div>
              <span>03</span>
              <h3>Order with confidence</h3>
              <p>Add to cart, review totals, confirm your pending order, and check calculated ETA.</p>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="brand footer-brand">
          <img
            className="brand-mark"
            src={getLocalImageUrl("/logo-mark.svg")}
            alt="Twiggy Genie"
          />
          <span>Twiggy <strong>Genie</strong></span>
        </div>
        <p>Thoughtful food discovery, powered by your preferences.</p>
        <span>© 2026 Twiggy Genie</span>
      </footer>

      {selectedDish && (
        <DishDetailModal
          dish={selectedDish}
          restaurant={selectedRestaurant}
          adding={cartBusy}
          onClose={() => setSelectedDish(null)}
          onAdd={handleAddDish}
        />
      )}

      {cartOpen && (
        <CartDrawer
          cart={cart}
          user={user}
          city={city}
          busy={cartBusy}
          error={cartError}
          onClose={() => setCartOpen(false)}
          onUpdateQuantity={handleUpdateCartItem}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={handleClearCart}
          onCheckout={handleCheckout}
          onOpenAuth={() => {
            setCartOpen(false);
            setAuthNotice("Sign in to access your cart and place orders.");
            setAuthOpen(true);
          }}
        />
      )}

      {authOpen && (
        <AuthModal
          notice={authNotice}
          onClose={() => setAuthOpen(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      {ordersOpen && user && token && (
        <OrdersModal
          user={user}
          token={token}
          onClose={() => setOrdersOpen(false)}
        />
      )}

      <AiAssistant
        city={city}
        busy={cartBusy}
        onAddDish={handleAddDish}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
