import { useEffect, useState } from "react";
import { cancelOrder, confirmOrder, fetchDeliveryEta, fetchUserOrders } from "../utils/api";

function OrdersModal({ user, token, onClose }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyOrderId, setBusyOrderId] = useState(null);
  const [etaByOrder, setEtaByOrder] = useState({});

  async function loadOrders() {
    setLoading(true);
    setError("");
    try {
      const data = await fetchUserOrders(user.id, token);
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, [user.id, token]);

  async function handleConfirm(orderId) {
    setBusyOrderId(orderId);
    setError("");
    try {
      await confirmOrder(orderId, token);
      await loadOrders();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleCancel(orderId) {
    setBusyOrderId(orderId);
    setError("");
    try {
      await cancelOrder(orderId, token);
      await loadOrders();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleCheckEta(orderId) {
    setBusyOrderId(orderId);
    setError("");
    try {
      const data = await fetchDeliveryEta(orderId, token);
      setEtaByOrder((prev) => ({ ...prev, [orderId]: data }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyOrderId(null);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="menu-modal orders-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="orders-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header>
          <div>
            <span className="eyebrow">Order history</span>
            <h2 id="orders-modal-title">Your orders</h2>
            <p>{user.name} · {user.email}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close orders">×</button>
        </header>

        <div className="menu-list">
          {error && <div className="message error inline">{error}</div>}
          {loading ? (
            <p className="menu-status">Loading orders…</p>
          ) : orders.length === 0 ? (
            <p className="menu-status">No orders yet. Place your first order from any open restaurant.</p>
          ) : (
            orders.map((order) => {
              const eta = etaByOrder[order.id];
              const orderRestaurants = [
                ...new Map(
                  order.items
                    ?.map((item) => item.dish?.restaurant)
                    .filter(Boolean)
                    .map((restaurant) => [restaurant.id, restaurant]),
                ).values(),
              ];
              return (
                <article className="order-card" key={order.id}>
                  <div className="order-card-head">
                    <div>
                      <strong>{order.orderNumber}</strong>
                      <span>
                        {orderRestaurants.length > 1
                          ? `${orderRestaurants.length} restaurants`
                          : orderRestaurants[0]?.name || order.restaurant?.name || order.restaurantId}
                      </span>
                    </div>
                    <span className={`order-status-pill ${order.orderStatus}`}>
                      {order.orderStatus.replace("_", " ")}
                    </span>
                  </div>

                  <p className="order-meta">
                    {order.deliveryAddress} · ₹{Number(order.totalAmount).toFixed(0)} · ETA ~{order.estimatedDeliveryMinutes} min
                  </p>

                  {order.items?.length > 0 && (
                    <ul className="order-items-mini">
                      {order.items.map((item) => (
                        <li key={item.id}>
                          {item.quantity}× {item.dishName} <span>₹{Number(item.totalPrice).toFixed(0)}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {eta && (
                    <div className="eta-box">
                      Est. {eta.etaMinutes ?? eta.estimatedMinutes ?? order.estimatedDeliveryMinutes} min
                      {eta.distanceKm !== undefined ? ` · ${Number(eta.distanceKm).toFixed(1)} km away` : ""}
                    </div>
                  )}

                  <div className="order-actions">
                    {order.orderStatus === "pending" && (
                      <button
                        type="button"
                        className="primary-btn small"
                        disabled={busyOrderId === order.id}
                        onClick={() => handleConfirm(order.id)}
                      >
                        Confirm order
                      </button>
                    )}
                    {["pending", "confirmed"].includes(order.orderStatus) && (
                      <button
                        type="button"
                        className="secondary-btn small"
                        disabled={busyOrderId === order.id}
                        onClick={() => handleCancel(order.id)}
                      >
                        Cancel
                      </button>
                    )}
                    {order.orderStatus !== "cancelled" && (
                      <button
                        type="button"
                        className="reset-link"
                        disabled={busyOrderId === order.id}
                        onClick={() => handleCheckEta(order.id)}
                      >
                        Check ETA
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

export default OrdersModal;
