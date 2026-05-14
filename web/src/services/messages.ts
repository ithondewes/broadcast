import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { Message, MessageStatus, ContactSnapshot } from '../types';

const col = collection(db, 'messages');

export const subscribeToMessages = (
  connectionId: string,
  userId: string,
  onData: (messages: Message[]) => void
) => {
  const q = query(
    col,
    where('userId', '==', userId),
    where('connectionId', '==', connectionId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) =>
    onData(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Message)))
  );
};

export const createMessage = (
  userId: string,
  connectionId: string,
  content: string,
  contacts: ContactSnapshot[],
  scheduledAt: Date,
  status: MessageStatus = 'scheduled'
) =>
  addDoc(col, {
    content,
    connectionId,
    userId,
    contactIds: contacts.map((c) => c.id),
    contactSnapshots: contacts.map((c) => ({ id: c.id, name: c.name, phone: c.phone })),
    status,
    scheduledAt: Timestamp.fromDate(scheduledAt),
    ...(status === 'sent' && { sentAt: Timestamp.fromDate(scheduledAt) }),
    createdAt: serverTimestamp(),
  });

export const updateMessage = (
  id: string,
  data: { content?: string; contactIds?: string[]; scheduledAt?: Date }
) =>
  updateDoc(doc(db, 'messages', id), {
    ...(data.content !== undefined && { content: data.content }),
    ...(data.contactIds !== undefined && { contactIds: data.contactIds }),
    ...(data.scheduledAt !== undefined && {
      scheduledAt: Timestamp.fromDate(data.scheduledAt),
    }),
  });

export const deleteMessage = (id: string) =>
  deleteDoc(doc(db, 'messages', id));
