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
} from 'firebase/firestore';
import { db } from '../firebase';
import type { Contact } from '../types';

const col = collection(db, 'contacts');

export const subscribeToContacts = (
  connectionId: string,
  userId: string,
  onData: (contacts: Contact[]) => void
) => {
  const q = query(
    col,
    where('userId', '==', userId),
    where('connectionId', '==', connectionId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) =>
    onData(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Contact)))
  );
};

export const createContact = (
  userId: string,
  connectionId: string,
  name: string,
  phone: string
) => addDoc(col, { name, phone, userId, connectionId, createdAt: serverTimestamp() });

export const updateContact = (id: string, name: string, phone: string) =>
  updateDoc(doc(db, 'contacts', id), { name, phone });

export const deleteContact = (id: string) =>
  deleteDoc(doc(db, 'contacts', id));
