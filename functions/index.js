'use strict';

const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

const db = admin.firestore();

/**
 * A selection of creative and encouraging notification messages.
 */
const notificationMessages = {
  nearing: [
    "Just a heads up! '{title}' is due soon. You've got this!",
    "Friendly reminder: '{title}' is just around the corner.",
    "Don't forget, '{title}' is approaching. Time to shine!",
    "Quick reminder: '{title}' is coming up. Let's get it done!",
  ],
  morning: [
    "Good morning! ☀️ You have {count} tasks due today. Let's make it a productive one!",
    "Rise and shine! {count} tasks are on your plate for today. You can do it!",
    "Hello there! Your daily briefing shows {count} tasks due today. Let's get started!",
  ],
  overdue: [
    "Good evening! Looks like {count} tasks are overdue. Let's clear them up!",
    "Evening check-in: You have {count} overdue tasks needing attention.",
    "A few things need your focus. {count} tasks are past their deadline. Let's tackle them!",
  ],
};

/**
 * Selects a random message from a given array.
 * @param {string[]} messageArray The array of messages.
 * @return {string} A random message.
 */
const getRandomMessage = (messageArray) =>
  messageArray[Math.floor(Math.random() * messageArray.length)];

/**
 * Fetches all FCM tokens for a given user.
 * @param {string} userId The user's ID.
 * @return {Promise<string[]>} A promise that resolves to an array of FCM tokens.
 */
const getFcmTokens = async (userId) => {
  const tokensSnapshot = await db.collection(`users/${userId}/fcmTokens`).get();
  if (tokensSnapshot.empty) {
    return [];
  }
  return tokensSnapshot.docs.map((doc) => doc.id);
};

/**
 * Cloud Function that runs every 5 minutes to check for tasks with approaching deadlines.
 */
exports.deadlineNearingReminder = functions.pubsub
  .schedule('every 5 minutes')
  .onRun(async (context) => {
    const now = admin.firestore.Timestamp.now();
    // Default offset: send reminder 30 minutes before deadline.
    const reminderOffsetMinutes = 30;
    const reminderTime = new admin.firestore.Timestamp(
      now.seconds + reminderOffsetMinutes * 60,
      now.nanoseconds
    );

    // Query for pending tasks where the deadline is within the next 5-minute window.
    const querySnapshot = await db
      .collectionGroup('tasks')
      .where('status', '==', 'Pending')
      .where('deadline', '>=', now)
      .where('deadline', '<=', reminderTime)
      .get();

    if (querySnapshot.empty) {
      console.log('No tasks nearing their deadline.');
      return;
    }

    const tasks = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    for (const task of tasks) {
      const { title, userId } = task;
      const tokens = await getFcmTokens(userId);

      if (tokens.length > 0) {
        const message = getRandomMessage(notificationMessages.nearing).replace(
          '{title}',
          title
        );
        const payload = {
          notification: {
            title: 'Task Reminder',
            body: message,
          },
        };
        await admin.messaging().sendToDevice(tokens, payload);
        console.log(`Sent approaching deadline notification for task: ${title} to user: ${userId}`);
      }
    }
  });

/**
 * Cloud Function that runs every morning at 8 AM to send a digest of tasks due today.
 */
exports.dailyMorningDigest = functions.pubsub
  .schedule('every day 08:00')
  .timeZone('America/Los_Angeles') // Set to your target timezone
  .onRun(async (context) => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const startTimestamp = admin.firestore.Timestamp.fromDate(todayStart);
    const endTimestamp = admin.firestore.Timestamp.fromDate(todayEnd);

    const querySnapshot = await db
      .collectionGroup('tasks')
      .where('status', 'in', ['Pending', 'In Progress'])
      .where('deadline', '>=', startTimestamp)
      .where('deadline', '<=', endTimestamp)
      .get();

    if (querySnapshot.empty) {
      console.log('No tasks due today for any user.');
      return;
    }

    // Group tasks by user
    const userTasks = {};
    querySnapshot.forEach((doc) => {
      const task = doc.data();
      if (!userTasks[task.userId]) {
        userTasks[task.userId] = [];
      }
      userTasks[task.userId].push(task);
    });

    for (const userId in userTasks) {
      const tasks = userTasks[userId];
      const tokens = await getFcmTokens(userId);

      if (tokens.length > 0) {
        const message = getRandomMessage(notificationMessages.morning).replace(
          '{count}',
          tasks.length
        );
        const payload = {
          notification: {
            title: "Today's Agenda",
            body: message,
          },
        };
        await admin.messaging().sendToDevice(tokens, payload);
        console.log(`Sent daily digest to user: ${userId}`);
      }
    }
  });

/**
 * Cloud Function that runs every evening at 8 PM to send a reminder for overdue tasks.
 */
exports.eveningOverdueReminder = functions.pubsub
  .schedule('every day 20:00')
  .timeZone('America/Los_Angeles') // Set to your target timezone
  .onRun(async (context) => {
    const now = admin.firestore.Timestamp.now();

    const querySnapshot = await db
      .collectionGroup('tasks')
      .where('status', 'in', ['Pending', 'In Progress'])
      .where('deadline', '<', now)
      .get();

    if (querySnapshot.empty) {
      console.log('No overdue tasks for any user.');
      return;
    }

    // Group overdue tasks by user
    const userTasks = {};
    querySnapshot.forEach((doc) => {
      const task = doc.data();
      if (!userTasks[task.userId]) {
        userTasks[task.userId] = [];
      }
      userTasks[task.userId].push(task);
    });

    for (const userId in userTasks) {
      const tasks = userTasks[userId];
      const tokens = await getFcmTokens(userId);

      if (tokens.length > 0) {
        const message = getRandomMessage(notificationMessages.overdue).replace(
          '{count}',
          tasks.length
        );
        const payload = {
          notification: {
            title: 'Overdue Tasks',
            body: message,
          },
        };
        await admin.messaging().sendToDevice(tokens, payload);
        console.log(`Sent overdue reminder to user: ${userId}`);
      }
    }
  });
