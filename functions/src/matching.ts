import { onDocumentUpdated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";

type SwipeDirection = "right" | "left";

function detectMatch(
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

export const onSessionUpdated = onDocumentUpdated(
  "households/{hid}/sessions/{sid}",
  async (event) => {
    const after = event.data?.after.data();
    if (!after || after.status !== "active") return;
    const hid = event.params.hid;
    const householdSnap = await admin.firestore().doc(`households/${hid}`).get();
    const members: string[] = householdSnap.data()?.members ?? [];
    const matchedPlaceId = detectMatch(after.swipes ?? {}, members);
    if (!matchedPlaceId) return;
    await event.data?.after.ref.update({ status: "matched", matchedPlaceId });
  }
);
