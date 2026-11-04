import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

/**
 * Singleton Firebase Admin App Initializer.
 * Compatible with Vercel Serverless Functions.
 *
 * Uses modern modular Firebase Admin API:
 * - initializeApp, cert from 'firebase-admin/app'
 * - getMessaging from 'firebase-admin/messaging'
 *
 * Reads:
 * - FIREBASE_PROJECT_ID
 * - FIREBASE_CLIENT_EMAIL
 * - FIREBASE_PRIVATE_KEY
 */
export function getFirebaseAdminApp() {
  const existingApps = getApps();
  if (existingApps.length > 0) {
    return existingApps[0];
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) {
    console.warn('[FirebaseAdmin] Firebase environment variables not fully configured. Push notifications skipped.');
    return null;
  }

  // Handle escaped newline strings and strip surrounding quotes commonly introduced in Vercel environment variables
  if (typeof privateKey === 'string') {
    privateKey = privateKey.trim();
    if (
      (privateKey.startsWith('"') && privateKey.endsWith('"')) ||
      (privateKey.startsWith("'") && privateKey.endsWith("'"))
    ) {
      privateKey = privateKey.slice(1, -1);
    }
    if (privateKey.includes('\\n')) {
      privateKey = privateKey.replace(/\\n/g, '\n');
    }
  }

  try {
    const app = initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    return app;
  } catch (error) {
    console.error('[FirebaseAdmin] Failed to initialize Firebase Admin SDK:', error.message);
    return null;
  }
}

/**
 * Retrieves the Firebase Messaging service instance for the initialized app.
 */
export function getFirebaseMessaging() {
  try {
    const app = getFirebaseAdminApp();
    if (!app) {
      return null;
    }
    return getMessaging(app);
  } catch (error) {
    console.error('[FirebaseAdmin] Failed to get Firebase Messaging service:', error.message);
    return null;
  }
}

// Backwards compatibility alias
export const getFirebaseAdmin = getFirebaseAdminApp;

export default getFirebaseMessaging;
