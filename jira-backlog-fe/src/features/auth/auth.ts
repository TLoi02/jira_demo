const AUTH_STORAGE_KEY = 'currentUserId'

export const getAuthStorageKey = () => AUTH_STORAGE_KEY

export const getCurrentUserId = (): string | null => {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(AUTH_STORAGE_KEY)
  } catch {
    return null
  }
}

export const setCurrentUserId = (userId: string | null) => {
  if (typeof window === 'undefined') return
  try {
    if (!userId) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY)
    } else {
      window.localStorage.setItem(AUTH_STORAGE_KEY, userId)
    }
  } catch {
    // ignore storage errors
  }
}

export const isAuthenticated = () => !!getCurrentUserId()
