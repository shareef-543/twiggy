const EARTH_RADIUS_KM = 6371;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function calculateDistanceKm(from, to) {
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  const deltaLat = toRadians(to.latitude - from.latitude);
  const deltaLng = toRadians(to.longitude - from.longitude);

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;

  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function calculateTravelMinutes(distanceKm, speedKmh) {
  if (!Number.isFinite(distanceKm) || distanceKm < 0) {
    throw new TypeError("Distance must be a finite non-negative number");
  }
  if (!Number.isFinite(speedKmh) || speedKmh <= 0) {
    throw new TypeError("Travel speed must be a positive number");
  }
  return Math.ceil((distanceKm / speedKmh) * 60);
}

function calculateDeliveryEta(preparationMinutes, restaurant, customer, speedKmh) {
  if (!Number.isInteger(preparationMinutes) || preparationMinutes <= 0) {
    throw new TypeError("Preparation minutes must be a positive integer");
  }

  const distanceKm = calculateDistanceKm(
    { latitude: Number(restaurant.latitude), longitude: Number(restaurant.longitude) },
    { latitude: Number(customer.latitude), longitude: Number(customer.longitude) },
  );
  const travelMinutes = calculateTravelMinutes(distanceKm, speedKmh);

  return {
    distanceKm,
    travelMinutes,
    preparationMinutes,
    totalEtaMinutes: preparationMinutes + travelMinutes,
  };
}

module.exports = {
  calculateDistanceKm,
  calculateTravelMinutes,
  calculateDeliveryEta,
};
