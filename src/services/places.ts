import { functionsBaseUrl } from "@/firebase/config";
import type { Coords, Restaurant } from "@/types";

const MOCK_RESTAURANTS: Restaurant[] = [
  { placeId: "mock-1", name: "Tony's Pizzeria", cuisine: "Italian", rating: 4.5, priceLevel: 2, location: { lat: 0, lng: 0 } },
  { placeId: "mock-2", name: "Sakura Sushi", cuisine: "Japanese", rating: 4.7, priceLevel: 3, location: { lat: 0, lng: 0 } },
  { placeId: "mock-3", name: "El Mariachi", cuisine: "Mexican", rating: 4.3, priceLevel: 1, location: { lat: 0, lng: 0 } },
  { placeId: "mock-4", name: "Burger Barn", cuisine: "American", rating: 4.1, priceLevel: 2, location: { lat: 0, lng: 0 } },
  { placeId: "mock-5", name: "Pho Real", cuisine: "Vietnamese", rating: 4.6, priceLevel: 1, location: { lat: 0, lng: 0 } },
  { placeId: "mock-6", name: "The Curry House", cuisine: "Indian", rating: 4.4, priceLevel: 2, location: { lat: 0, lng: 0 } },
  { placeId: "mock-7", name: "Olive & Vine", cuisine: "Mediterranean", rating: 4.5, priceLevel: 3, location: { lat: 0, lng: 0 } },
  { placeId: "mock-8", name: "Dragon Wok", cuisine: "Chinese", rating: 4.2, priceLevel: 2, location: { lat: 0, lng: 0 } },
];

export async function fetchNearbyRestaurants(coords: Coords, radiusMeters = 3000): Promise<Restaurant[]> {
  if (!functionsBaseUrl) {
    return MOCK_RESTAURANTS.map((r) => ({ ...r, location: coords }));
  }
  const url = `${functionsBaseUrl}/places?lat=${coords.lat}&lng=${coords.lng}&radius=${radiusMeters}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Places fetch failed: ${res.status}`);
  const data = (await res.json()) as { restaurants: Restaurant[] };
  return data.restaurants;
}
