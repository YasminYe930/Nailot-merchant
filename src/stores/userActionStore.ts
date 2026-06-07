import { create } from "zustand";

export interface UserAction {
  type: "view" | "click" | "filter";
  target: string;
  metadata?: any;
}

interface UserActionState {
  lastPage: string;
  lastAction: UserAction | null;
  timestamp: number;
  lastProcessedHash: string;
  
  recordPageVisit: (pageName: string) => void;
  recordAction: (action: UserAction) => void;
  setLastProcessedHash: (hash: string) => void;
  clearStore: () => void;
}

export const useUserActionStore = create<UserActionState>((set) => ({
  lastPage: "主页",
  lastAction: null,
  timestamp: Date.now(),
  lastProcessedHash: "",

  recordPageVisit: (pageName: string) => 
    set(() => ({
      lastPage: pageName,
      timestamp: Date.now()
    })),

  recordAction: (action: UserAction) => 
    set(() => ({
      lastAction: action,
      timestamp: Date.now()
    })),

  setLastProcessedHash: (hash: string) => 
    set({ lastProcessedHash: hash }),

  clearStore: () => 
    set({
      lastPage: "主页",
      lastAction: null,
      timestamp: Date.now(),
      lastProcessedHash: ""
    })
}));
