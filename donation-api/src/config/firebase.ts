import admin from "firebase-admin";
import { getEnv } from "./env";

let initialized = false;

export function getFirebaseApp(): admin.app.App {
  const env = getEnv();
  if (!env.FIREBASE_PROJECT_ID || !env.FIREBASE_CLIENT_EMAIL || !env.FIREBASE_PRIVATE_KEY) {
    throw new Error("Firebase credentials are not configured");
  }
  if (!initialized) {
    const privateKey = env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n");
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        privateKey,
      }),
    });
    initialized = true;
  }
  return admin.app();
}

export function isFirebaseConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.FIREBASE_PROJECT_ID && env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY);
}
