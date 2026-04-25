import { onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";

const GOOGLE_PLACES_API_KEY = defineSecret("GOOGLE_PLACES_API_KEY");

type GoogleResult = {
  place_id: string;
  name: string;
  geometry: { location: { lat: number; lng: number } };
  vicinity?: string;
  rating?: number;
  price_level?: number;
  types?: string[];
  photos?: { photo_reference: string }[];
};

const TYPE_TO_CUISINE: Record<string, string> = {
  italian_restaurant: "Italian",
  japanese_restaurant: "Japanese",
  mexican_restaurant: "Mexican",
  chinese_restaurant: "Chinese",
  indian_restaurant: "Indian",
  thai_restaurant: "Thai",
  vietnamese_restaurant: "Vietnamese",
  american_restaurant: "American",
  mediterranean_restaurant: "Mediterranean",
  pizza_restaurant: "Pizza",
  sushi_restaurant: "Sushi",
};

function inferCuisine(types?: string[]): string | undefined {
  if (!types) return undefined;
  for (const t of types) if (TYPE_TO_CUISINE[t]) return TYPE_TO_CUISINE[t];
  return undefined;
}

function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const places = onRequest(
  { secrets: [GOOGLE_PLACES_API_KEY], cors: true },
  async (req, res) => {
    const lat = parseFloat(String(req.query.lat));
    const lng = parseFloat(String(req.query.lng));
    const radius = parseInt(String(req.query.radius ?? "3000"), 10);
    if (!isFinite(lat) || !isFinite(lng)) {
      res.status(400).json({ error: "lat/lng required" });
      return;
    }

    const url = new URL("https://maps.googleapis.com/maps/api/place/nearbysearch/json");
    url.searchParams.set("location", `${lat},${lng}`);
    url.searchParams.set("radius", String(radius));
    url.searchParams.set("type", "restaurant");
    url.searchParams.set("key", GOOGLE_PLACES_API_KEY.value());

    const r = await fetch(url.toString());
    if (!r.ok) {
      res.status(502).json({ error: `places api ${r.status}` });
      return;
    }
    const json = (await r.json()) as { results: GoogleResult[] };
    const restaurants = json.results.map((g) => ({
      placeId: g.place_id,
      name: g.name,
      cuisine: inferCuisine(g.types),
      address: g.vicinity,
      rating: g.rating,
      priceLevel: g.price_level,
      location: { lat: g.geometry.location.lat, lng: g.geometry.location.lng },
      distanceMeters: distanceMeters({ lat, lng }, g.geometry.location),
    }));
    res.json({ restaurants });
  }
);
