/**
 * Geolocation Utilities
 */

/**
 * Calculate distance between two GPS coordinates using Haversine formula
 * Returns distance in meters
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371000; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Check if coordinates are within a geofence
 */
const isWithinGeofence = (userLat, userLon, centerLat, centerLon, radiusMeters) => {
  const distance = calculateDistance(userLat, userLon, centerLat, centerLon);
  return { isWithin: distance <= radiusMeters, distance: Math.round(distance) };
};

module.exports = { calculateDistance, isWithinGeofence };
