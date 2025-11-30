
'use client';

import { getMessaging, getToken, isSupported } from 'firebase/messaging';
import { getApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

/**
 * Requests notification permission and saves the FCM token to Firestore.
 * 
 * You will need to get the VAPID key from your Firebase project settings
 * (Cloud Messaging -> Web configuration) and pass it to this function.
 * 
 * @param userId - The ID of the currently logged-in user.
 * @param vapidKey - The VAPID key for web push notifications.
 * @returns {Promise<{success: boolean, error?: string}>} - An object indicating success or failure.
 */
export const saveFcmToken = async (userId: string, vapidKey: string): Promise<{success: boolean, error?: string}> => {
  if (!userId) {
    console.error('User not authenticated. Cannot save FCM token.');
    return { success: false, error: 'User not authenticated.' };
  }

  // Firebase Cloud Messaging is only supported in secure contexts (HTTPS).
  const supported = await isSupported();
  if (!supported) {
      console.warn('Firebase Messaging is not supported in this browser or context.');
      return { success: false, error: 'Notifications not supported in this browser.' };
  }

  const app = getApp();
  const messaging = getMessaging(app);
  const firestore = getFirestore(app);

  try {
    const currentToken = await getToken(messaging, { vapidKey });

    if (currentToken) {
      console.log('FCM Token received:', currentToken);

      // Save the token to the user's subcollection. Using the token as the document ID
      // automatically handles duplicates.
      const tokenRef = doc(firestore, 'users', userId, 'fcmTokens', currentToken);
      await setDoc(tokenRef, { createdAt: new Date() });

      console.log('FCM token saved successfully to Firestore.');
      return { success: true };
    } else {
      // This happens if the user denies the notification permission.
      console.log('No registration token available. Request permission to generate one.');
      return { success: false, error: 'Notification permission not granted.' };
    }
  } catch (err) {
    console.error('An error occurred while retrieving or saving the token.', err);
    return { success: false, error: 'Could not retrieve or save notification token.' };
  }
};
