import crypto from "crypto";

function hashSeed(a, b) {
  const h = crypto.createHash("sha256").update(`${a}|${b}`).digest();
  return h.readUInt32BE(0);
}

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CATEGORY_KEYWORDS = {
  cafe: "cafe coffee shop",
  gym: "gym fitness center",
  restaurant: "restaurant food",
  retail: "store shop retail",
  salon: "hair salon beauty",
  default: "business",
};

const MOCK_SNIPPETS = {
  en: [
    "Great service and friendly staff.",
    "Prices are a bit high but quality is good.",
    "Crowded on weekends.",
    "Parking is difficult.",
    "Love the atmosphere.",
    "Slow service during rush hour.",
    "Clean and modern.",
  ],
  ar: [
    "???? ?????? ????? ????.",
    "??????? ?????? ????? ??? ?????? ????.",
    "?????? ?? ???? ????? ???????.",
    "????? ?? ????? ????????.",
    "????? ?????? ?????.",
    "?????? ????? ?? ????? ??????.",
    "?????? ???? ?????.",
  ],
};

/**
 * Deterministic mock: stable competitor counts and ratings for demo / offline.
 * Flow: generate nearby competitors -> synthesize review snippets -> aggregate review text for Gemini.
 */
export function mockPlacesSearch(category, location, lang = "en") {
  const seed = hashSeed(category.toLowerCase(), location.toLowerCase());
  const rand = mulberry32(seed);
  const baseCount = 5 + Math.floor(rand() * 25);
  const competitors = [];
  const kw = CATEGORY_KEYWORDS[category.toLowerCase()] || CATEGORY_KEYWORDS.default;
  let reviewBlob = "";
  const snippets = lang === "ar" ? MOCK_SNIPPETS.ar : MOCK_SNIPPETS.en;

  for (let i = 0; i < Math.min(baseCount, 15); i++) {
    const rating = 3 + rand() * 2;
    const reviews = 10 + Math.floor(rand() * 200);
    const name = `${kw.split(" ")[0]} ${location.split(",")[0].trim()} ${i + 1}`;
    const pick = () => snippets[Math.floor(rand() * snippets.length)];
    const text = `${pick()} ${pick()}`;
    reviewBlob += `[${name}] ${text}\n`;
    competitors.push({
      placeId: `mock-${seed}-${i}`,
      name,
      rating: Math.round(rating * 10) / 10,
      userRatingsTotal: reviews,
      reviewSnippets: [text],
    });
  }

  return { competitors, reviewsText: reviewBlob.trim(), source: "mock" };
}

/**
 * Google Places flow:
 * 1) Text Search by category/location
 * 2) Place Details per result (reviews)
 * 3) Aggregate review text for Gemini sentiment/market analysis
 */
export async function googlePlacesSearch(category, location, lang = "en") {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) {
    return mockPlacesSearch(category, location, lang);
  }
  const query = encodeURIComponent(`${category} in ${location}`);
  const language = lang === "ar" ? "ar" : "en";
  const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${query}&language=${language}&key=${key}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    return mockPlacesSearch(category, location, lang);
  }
  const results = data.results || [];
  const competitors = [];
  let reviewsText = "";

  for (const r of results.slice(0, 15)) {
    const placeId = r.place_id;
    let snippets = [];
    let detailRating = r.rating;
    let total = r.user_ratings_total || 0;
    if (placeId) {
      const dUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(placeId)}&language=${language}&fields=name,rating,user_ratings_total,reviews&key=${key}`;
      const dRes = await fetch(dUrl);
      const dJson = await dRes.json();
      const det = dJson.result;
      if (det) {
        detailRating = det.rating ?? detailRating;
        total = det.user_ratings_total ?? total;
        snippets = (det.reviews || []).slice(0, 3).map((rv) => rv.text).filter(Boolean);
      }
    }
    const name = r.name || "Unknown";
    snippets.forEach((t) => {
      reviewsText += `[${name}] ${t}\n`;
    });
    competitors.push({
      placeId,
      name,
      rating: detailRating || 0,
      userRatingsTotal: total,
      reviewSnippets: snippets,
    });
  }

  if (competitors.length === 0) {
    return mockPlacesSearch(category, location, lang);
  }

  return {
    competitors,
    reviewsText: reviewsText.trim() || mockPlacesSearch(category, location, lang).reviewsText,
    source: "google",
  };
}

export async function fetchPlacesData(category, location, lang = "en") {
  const useMock = process.env.USE_MOCK_PLACES === "true" || !process.env.GOOGLE_PLACES_API_KEY;
  if (useMock) {
    return mockPlacesSearch(category, location, lang);
  }
  return googlePlacesSearch(category, location, lang);
}
