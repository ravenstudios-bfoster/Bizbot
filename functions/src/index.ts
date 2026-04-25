import * as admin from "firebase-admin";
import { onRequest } from "firebase-functions/v2/https";
import { onDocumentUpdated } from "firebase-functions/v2/firestore";

admin.initializeApp();

export { places } from "./places";
export { onSessionUpdated } from "./matching";
