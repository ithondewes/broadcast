import { onSchedule } from 'firebase-functions/v2/scheduler';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

initializeApp();

const db = getFirestore();

export const processScheduledMessages = onSchedule('every 1 minutes', async () => {
  const now = Timestamp.now();

  const snapshot = await db
    .collection('messages')
    .where('status', '==', 'scheduled')
    .where('scheduledAt', '<=', now)
    .get();

  if (snapshot.empty) return;

  const batch = db.batch();
  snapshot.docs.forEach((docSnap) => {
    batch.update(docSnap.ref, { status: 'sent', sentAt: now });
  });

  await batch.commit();
  console.log(`Processed ${snapshot.size} scheduled message(s).`);
});
