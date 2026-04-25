import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import type { Coords, Restaurant, SwipeDirection } from "@/types";

export async function createSession(
  householdId: string,
  startedBy: string,
  location: Coords,
  candidates: Restaurant[]
) {
  const ref = await addDoc(collection(db, "households", householdId, "sessions"), {
    startedBy,
    startedAt: Date.now(),
    status: "active",
    location,
    candidates,
    swipes: {},
  });
  return ref.id;
}

export async function recordSwipe(
  householdId: string,
  sessionId: string,
  uid: string,
  placeId: string,
  direction: SwipeDirection
) {
  const ref = doc(db, "households", householdId, "sessions", sessionId);
  await updateDoc(ref, { [`swipes.${uid}.${placeId}`]: direction });
}

export async function setSessionMatched(
  householdId: string,
  sessionId: string,
  placeId: string
) {
  const ref = doc(db, "households", householdId, "sessions", sessionId);
  await updateDoc(ref, { status: "matched", matchedPlaceId: placeId });
}

export function detectMatch(
  swipes: Record<string, Record<string, SwipeDirection>>,
  members: string[]
): string | null {
  if (members.length < 2) return null;
  const [a, ...rest] = members;
  const aRights = Object.entries(swipes[a] ?? {})
    .filter(([, dir]) => dir === "right")
    .map(([pid]) => pid);
  for (const pid of aRights) {
    if (rest.every((m) => swipes[m]?.[pid] === "right")) return pid;
  }
  return null;
}
