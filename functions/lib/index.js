"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processScheduledMessages = void 0;
const scheduler_1 = require("firebase-functions/v2/scheduler");
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
(0, app_1.initializeApp)();
const db = (0, firestore_1.getFirestore)();
exports.processScheduledMessages = (0, scheduler_1.onSchedule)('every 1 minutes', async () => {
    const now = firestore_1.Timestamp.now();
    const snapshot = await db
        .collection('messages')
        .where('status', '==', 'scheduled')
        .where('scheduledAt', '<=', now)
        .get();
    if (snapshot.empty)
        return;
    const batch = db.batch();
    snapshot.docs.forEach((docSnap) => {
        batch.update(docSnap.ref, { status: 'sent', sentAt: now });
    });
    await batch.commit();
    console.log(`Processed ${snapshot.size} scheduled message(s).`);
});
//# sourceMappingURL=index.js.map