import { writable } from 'svelte/store';

// User store
export interface UserProfile {
  id: string;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
}

export interface UserState {
  profile: UserProfile | null;
  loading: boolean;
}

export const userStore = writable<UserState>({
  profile: null,
  loading: true
});

// Re-export navigation stores
export * from './navigation';
