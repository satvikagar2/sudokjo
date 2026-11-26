// localStorage that never throws (private mode, blocked storage, SSR/tests → silently no-op).
import type { StateStorage } from 'zustand/middleware'

const has = (): boolean => {
  try {
    return typeof localStorage !== 'undefined' && localStorage !== null
  } catch {
    return false
  }
}

export const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return has() ? localStorage.getItem(name) : null
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      if (has()) localStorage.setItem(name, value)
    } catch {
      /* quota or blocked: the game keeps working, it just won't be saved */
    }
  },
  removeItem: (name) => {
    try {
      if (has()) localStorage.removeItem(name)
    } catch {
      /* ignore */
    }
  },
}
