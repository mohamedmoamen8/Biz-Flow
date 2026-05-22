import crypto from "crypto";

const CATEGORY_TO_TYPE = {
  cafe: "cafe",
  coffee: "cafe",
  restaurant: "restaurant",
  gym: "gym",
  fitness: "gym",
  salon: "beauty_salon",
  beauty: "beauty_salon",
  retail: "store",
  store: "store",
  default: "establishment",
};

function toType(businessType) {
  const key = String(businessType || "").toLowerCase();
  return CATEGORY_TO_TYPE[key] || CATEGORY_TO_TYPE.default;
}

function hashSeed(...parts) {
  const h = crypto.createHash("sha256").update(parts.join("|")).digest();
  return h.readUInt32BE(0);
}

function mulberry32(seed) {
  return function rand() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mockNearbyCompetitors({ businessType, lat, lng, radius = 3000 }) {
  const seed = hashSeed(String(businessType), String(lat), String(lng), String(radius));
  const rand = mulberry32(seed);
  const count = 8 + Math.floor(rand() * 10);
  const type = toType(businessType);

  const rows = Array.from({ length: count }).map((_, i) => {
    const jitterLat = (rand() - 0.5) * 0.04;
    const jitterLng = (rand() - 0.5) * 0.04;
    return {
      placeId: `mock-${seed}-${i}`,
      name: `${type.replace("_", " ")} ${i + 1}`,
      rating: Math.round((3 + rand() * 2) * 10) / 10,
      user_ratings_total: 10 + Math.floor(rand() * 400),
      location: {
        lat: Number((lat + jitterLat).toFixed(7)),
        lng: Number((lng + jitterLng).toFixed(7)),
      },
    };
  });

  return { competitors: rows, source: "mock" };
}

export async function fetchNearbyCompetitors({ businessType, lat, lng, radius = 3000 }) {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) {
    return mockNearbyCompetitors({ businessType, lat, lng, radius });
  }

  const type = toType(businessType);
  const url =
    "https://maps.googleapis.com/maps/api/place/nearbysearch/json" +
    `?location=${encodeURIComponent(`${lat},${lng}`)}` +
    `&radius=${encodeURIComponent(String(radius))}` +
    `&type=${encodeURIComponent(type)}` +
    `&key=${encodeURIComponent(key)}`;

  const res = await fetch(url);
  const data = await res.json();

  if (!res.ok || (data.status !== "OK" && data.status !== "ZERO_RESULTS")) {
    return mockNearbyCompetitors({ businessType, lat, lng, radius });
  }

  const competitors = (data.results || []).map((item) => ({
    placeId: item.place_id ?? null,
    name: item.name ?? "Unknown",
    rating: item.rating ?? 0,
    user_ratings_total: item.user_ratings_total ?? 0,
    location: {
      lat: item?.geometry?.location?.lat ?? lat,
      lng: item?.geometry?.location?.lng ?? lng,
    },
  }));

  return {
    competitors,
    source: "google",
  };
}
