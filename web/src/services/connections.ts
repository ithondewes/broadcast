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
  getDocs,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { Connection } from '../types';

const col = collection(db, 'connections');

export const subscribeToConnections = (
  userId: string,
  onData: (connections: Connection[]) => void
) => {
  const q = query(col, where('userId', '==', userId), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) =>
    onData(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Connection)))
  );
};

export const createConnection = (userId: string, name: string) =>
  addDoc(col, { name, userId, createdAt: serverTimestamp() });

export const updateConnection = (id: string, name: string) =>
  updateDoc(doc(db, 'connections', id), { name });

export const deleteConnectionWithData = async (id: string) => {
  const [contactsSnap, messagesSnap] = await Promise.all([
    getDocs(query(collection(db, 'contacts'), where('connectionId', '==', id))),
    getDocs(query(collection(db, 'messages'), where('connectionId', '==', id))),
  ]);

  const batch = writeBatch(db);
  [...contactsSnap.docs, ...messagesSnap.docs].forEach((d) => batch.delete(d.ref));
  batch.delete(doc(db, 'connections', id));
  await batch.commit();
};
