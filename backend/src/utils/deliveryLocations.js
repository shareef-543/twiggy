const DELIVERY_LOCATIONS = [
  { address: "Indiranagar, Bengaluru", city: "Bengaluru", latitude: 12.9784, longitude: 77.6408, deliveryFee: 40 },
  { address: "Koramangala, Bengaluru", city: "Bengaluru", latitude: 12.9352, longitude: 77.6245, deliveryFee: 50 },
  { address: "Whitefield, Bengaluru", city: "Bengaluru", latitude: 12.9698, longitude: 77.7499, deliveryFee: 70 },
  { address: "HSR Layout, Bengaluru", city: "Bengaluru", latitude: 12.9116, longitude: 77.6389, deliveryFee: 55 },
  { address: "MG Road, Bengaluru", city: "Bengaluru", latitude: 12.9758, longitude: 77.6068, deliveryFee: 45 },
  { address: "Bandra, Mumbai", city: "Mumbai", latitude: 19.0596, longitude: 72.8295, deliveryFee: 55 },
  { address: "Andheri, Mumbai", city: "Mumbai", latitude: 19.1136, longitude: 72.8697, deliveryFee: 65 },
  { address: "Colaba, Mumbai", city: "Mumbai", latitude: 18.9067, longitude: 72.8147, deliveryFee: 75 },
  { address: "Powai, Mumbai", city: "Mumbai", latitude: 19.1176, longitude: 72.9060, deliveryFee: 70 },
  { address: "Dadar, Mumbai", city: "Mumbai", latitude: 19.0178, longitude: 72.8448, deliveryFee: 60 },
  { address: "Connaught Place, Delhi", city: "Delhi", latitude: 28.6315, longitude: 77.2167, deliveryFee: 45 },
  { address: "Saket, Delhi", city: "Delhi", latitude: 28.5244, longitude: 77.2066, deliveryFee: 55 },
  { address: "Karol Bagh, Delhi", city: "Delhi", latitude: 28.6519, longitude: 77.1909, deliveryFee: 50 },
  { address: "Dwarka, Delhi", city: "Delhi", latitude: 28.5921, longitude: 77.0460, deliveryFee: 75 },
  { address: "Rohini, Delhi", city: "Delhi", latitude: 28.7495, longitude: 77.0565, deliveryFee: 80 },
  { address: "Banjara Hills, Hyderabad", city: "Hyderabad", latitude: 17.4156, longitude: 78.4347, deliveryFee: 45 },
  { address: "Jubilee Hills, Hyderabad", city: "Hyderabad", latitude: 17.4326, longitude: 78.4071, deliveryFee: 50 },
  { address: "Gachibowli, Hyderabad", city: "Hyderabad", latitude: 17.4401, longitude: 78.3489, deliveryFee: 65 },
  { address: "Hitech City, Hyderabad", city: "Hyderabad", latitude: 17.4486, longitude: 78.3908, deliveryFee: 60 },
  { address: "Secunderabad, Hyderabad", city: "Hyderabad", latitude: 17.4399, longitude: 78.4983, deliveryFee: 70 },
  { address: "T Nagar, Chennai", city: "Chennai", latitude: 13.0418, longitude: 80.2341, deliveryFee: 45 },
  { address: "Anna Nagar, Chennai", city: "Chennai", latitude: 13.0850, longitude: 80.2101, deliveryFee: 55 },
  { address: "Adyar, Chennai", city: "Chennai", latitude: 13.0067, longitude: 80.2206, deliveryFee: 50 },
  { address: "Velachery, Chennai", city: "Chennai", latitude: 12.9815, longitude: 80.2180, deliveryFee: 60 },
  { address: "Nungambakkam, Chennai", city: "Chennai", latitude: 13.0604, longitude: 80.2425, deliveryFee: 50 },
  { address: "Kothrud, Pune", city: "Pune", latitude: 18.5074, longitude: 73.8077, deliveryFee: 45 },
  { address: "Hinjewadi, Pune", city: "Pune", latitude: 18.5912, longitude: 73.7389, deliveryFee: 70 },
  { address: "Viman Nagar, Pune", city: "Pune", latitude: 18.5679, longitude: 73.9143, deliveryFee: 65 },
  { address: "Baner, Pune", city: "Pune", latitude: 18.5590, longitude: 73.7868, deliveryFee: 55 },
  { address: "Koregaon Park, Pune", city: "Pune", latitude: 18.5362, longitude: 73.8930, deliveryFee: 50 },
];

function normalizeAddress(address) {
  return String(address || "").trim().toLowerCase();
}

function resolveDeliveryLocation(address, latitude, longitude, city) {
  const normalizedAddress = normalizeAddress(address);
  const location = DELIVERY_LOCATIONS.find(
    (item) => normalizeAddress(item.address) === normalizedAddress,
  );
  if (!location) return null;
  if (city && city !== "All cities" && location.city !== city) return null;

  const coordinateMatches =
    Math.abs(Number(latitude) - location.latitude) <= 0.001 &&
    Math.abs(Number(longitude) - location.longitude) <= 0.001;
  return coordinateMatches ? location : null;
}

module.exports = {
  DELIVERY_LOCATIONS,
  resolveDeliveryLocation,
};
