import type { Meal, Restaurant } from "@/types";

const DAY_MS = 24 * 60 * 60 * 1000;

export type RankOptions = {
  recencyHalfLifeDays?: number;
  cuisineVarietyWeight?: number;
  ratingWeight?: number;
  distanceWeight?: number;
};

export function rankRestaurants(
  restaurants: Restaurant[],
  history: Meal[],
  opts: RankOptions = {}
): Restaurant[] {
  const {
    recencyHalfLifeDays = 14,
    cuisineVarietyWeight = 1.5,
    ratingWeight = 1,
    distanceWeight = 0.0005,
  } = opts;

  const now = Date.now();
  const visitsByPlaceId = new Map<string, number[]>();
  const visitsByCuisine = new Map<string, number[]>();
  for (const m of history) {
    if (m.placeId) {
      const arr = visitsByPlaceId.get(m.placeId) ?? [];
      arr.push(m.eatenAt);
      visitsByPlaceId.set(m.placeId, arr);
    }
    if (m.cuisine) {
      const arr = visitsByCuisine.get(m.cuisine) ?? [];
      arr.push(m.eatenAt);
      visitsByCuisine.set(m.cuisine, arr);
    }
  }

  const recencyPenalty = (timestamps: number[] | undefined): number => {
    if (!timestamps?.length) return 0;
    return timestamps.reduce((acc, t) => {
      const ageDays = (now - t) / DAY_MS;
      return acc + Math.pow(0.5, ageDays / recencyHalfLifeDays);
    }, 0);
  };

  const scored = restaurants.map((r) => {
    const placePenalty = recencyPenalty(visitsByPlaceId.get(r.placeId));
    const cuisinePenalty = r.cuisine ? recencyPenalty(visitsByCuisine.get(r.cuisine)) : 0;
    const ratingScore = (r.rating ?? 3.5) * ratingWeight;
    const distanceScore = -1 * (r.distanceMeters ?? 0) * distanceWeight;
    const score =
      ratingScore + distanceScore - placePenalty * 2 - cuisinePenalty * cuisineVarietyWeight;
    return { r, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.r);
}
