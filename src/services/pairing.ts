import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "@/firebase/config";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateCode(len = 6): string {
  let out = "";
  for (let i = 0; i < len; i++) out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return out;
}

export async function createHouseholdWithCode(uid: string): Promise<{ householdId: string; code: string }> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateCode();
    const codeRef = doc(db, "inviteCodes", code);
    try {
      const householdId = await runTransaction(db, async (tx) => {
        const codeSnap = await tx.get(codeRef);
        if (codeSnap.exists()) throw new Error("code-collision");
        const householdRef = doc(db, "households", `h_${uid}_${Date.now()}`);
        tx.set(householdRef, {
          members: [uid],
          createdAt: Date.now(),
        });
        tx.set(codeRef, {
          householdId: householdRef.id,
          createdAt: Date.now(),
        });
        tx.set(doc(db, "users", uid), { householdId: householdRef.id }, { merge: true });
        return householdRef.id;
      });
      return { householdId, code };
    } catch (e: any) {
      if (e?.message !== "code-collision") throw e;
    }
  }
  throw new Error("Could not generate unique invite code");
}

export async function joinHouseholdByCode(uid: string, code: string): Promise<string> {
  const codeRef = doc(db, "inviteCodes", code.toUpperCase());
  const codeSnap = await getDoc(codeRef);
  if (!codeSnap.exists()) throw new Error("Invalid invite code");
  const { householdId } = codeSnap.data() as { householdId: string };

  await runTransaction(db, async (tx) => {
    const hRef = doc(db, "households", householdId);
    const hSnap = await tx.get(hRef);
    if (!hSnap.exists()) throw new Error("Household not found");
    const members: string[] = hSnap.data().members ?? [];
    if (!members.includes(uid)) {
      tx.update(hRef, { members: [...members, uid] });
    }
    tx.set(doc(db, "users", uid), { householdId }, { merge: true });
  });
  return householdId;
}
