"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFirebaseApp = getFirebaseApp;
exports.isFirebaseConfigured = isFirebaseConfigured;
const firebase_admin_1 = __importDefault(require("firebase-admin"));
const env_1 = require("./env");
let initialized = false;
function getFirebaseApp() {
    const env = (0, env_1.getEnv)();
    if (!env.FIREBASE_PROJECT_ID || !env.FIREBASE_CLIENT_EMAIL || !env.FIREBASE_PRIVATE_KEY) {
        throw new Error("Firebase credentials are not configured");
    }
    if (!initialized) {
        const privateKey = env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n");
        firebase_admin_1.default.initializeApp({
            credential: firebase_admin_1.default.credential.cert({
                projectId: env.FIREBASE_PROJECT_ID,
                clientEmail: env.FIREBASE_CLIENT_EMAIL,
                privateKey,
            }),
        });
        initialized = true;
    }
    return firebase_admin_1.default.app();
}
function isFirebaseConfigured() {
    const env = (0, env_1.getEnv)();
    return Boolean(env.FIREBASE_PROJECT_ID && env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY);
}
//# sourceMappingURL=firebase.js.map