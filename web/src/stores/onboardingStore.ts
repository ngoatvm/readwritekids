import { create } from 'zustand';
import type { AgeBand } from '../types';

export interface ChildDraft {
  nickname: string;
  avatar: string;
  ageBand: AgeBand;
}

/** Child details entered on the setup page, held (not persisted) until placement finishes. */
interface OnboardingStore {
  draft: ChildDraft | null;
  setDraft: (d: ChildDraft | null) => void;
  /** True while a grown-up adds another child to an account that already has one. */
  adding: boolean;
  setAdding: (v: boolean) => void;
}

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  draft: null,
  setDraft: (draft) => set({ draft }),
  adding: false,
  setAdding: (adding) => set({ adding }),
}));
