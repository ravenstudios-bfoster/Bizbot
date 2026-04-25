export type Coords = { lat: number; lng: number };

export type Restaurant = {
  placeId: string;
  name: string;
  cuisine?: string;
  address?: string;
  rating?: number;
  priceLevel?: number;
  photoUrl?: string;
  location: Coords;
  distanceMeters?: number;
};

export type Meal = {
  id: string;
  restaurantName: string;
  placeId?: string;
  cuisine?: string;
  eatenAt: number;
  eatenBy: string[];
  rating?: number;
  source: "manual" | "plaid";
  cost?: number;
};

export type Household = {
  id: string;
  members: string[];
  createdAt: number;
};

export type SwipeDirection = "right" | "left";

export type Session = {
  id: string;
  startedBy: string;
  startedAt: number;
  status: "active" | "matched" | "cancelled";
  location: Coords;
  candidates: Restaurant[];
  swipes: Record<string, Record<string, SwipeDirection>>;
  matchedPlaceId?: string;
};

export type UserProfile = {
  uid: string;
  email: string | null;
  displayName: string | null;
  householdId?: string;
  createdAt: number;
};
