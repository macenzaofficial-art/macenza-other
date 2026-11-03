import admin from 'firebase-admin';

/**
 * Singleton Firebase Admin initializer.
 * Ensures initializeApp is called only once across serverless container invocations.
 *
 * Reads:
 * - FIREBASE_PROJECT_ID
 * - FIREBASE_CLIENT_EMAIL
 * - FIREBASE_PRIVATE_KEY
 */
export function getFirebaseAdmin() {
  if (admin.apps && admin.apps.length > 0) {
    return admin;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) {
    console.warn('[FirebaseAdmin] Firebase environment variables not fully configured. Push notifications skipped.');
    return null;
  }

  // Handle escaped newline strings commonly introduced in Vercel environment variables
  if (typeof privateKey === 'string' && privateKey.includes('\\n')) {
    privateKey = privateKey.replace(/\\n/g, '\n');
  }

  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    return admin;
  } catch (error) {
    console.error('[FirebaseAdmin] Failed to initialize Firebase Admin SDK:', error.message);
    return null;
  }
}

export default getFirebaseAdmin;
