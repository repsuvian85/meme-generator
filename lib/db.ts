"use client";
import { init } from '@instantdb/react';
import schema from '../instant.schema';
import type { AppSchema } from '../instant.schema';

const APP_ID = process.env.NEXT_PUBLIC_INSTANT_APP_ID!;

if (!APP_ID) {
  throw new Error('Missing NEXT_PUBLIC_INSTANT_APP_ID environment variable');
}

export const db = init<AppSchema>({ 
  appId: APP_ID, 
  schema 
});

export type { AppSchema };
