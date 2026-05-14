import type { Timestamp } from 'firebase/firestore';

export interface Connection {
  id: string;
  name: string;
  userId: string;
  createdAt: Timestamp;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  connectionId: string;
  userId: string;
  createdAt: Timestamp;
}

export type MessageStatus = 'scheduled' | 'sent';

export interface ContactSnapshot {
  id: string;
  name: string;
  phone: string;
}

export interface Message {
  id: string;
  content: string;
  connectionId: string;
  userId: string;
  contactIds: string[];
  contactSnapshots?: ContactSnapshot[];
  status: MessageStatus;
  scheduledAt: Timestamp;
  sentAt?: Timestamp;
  createdAt: Timestamp;
}
