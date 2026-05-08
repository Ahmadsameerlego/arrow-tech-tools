import { set, get, del, keys } from 'idb-keyval'

export const useStorage = () => {
  const save = async (key: string, data: any) => {
    try {
      await set(key, {
        data,
        timestamp: Date.now(),
        sessionId: useBrowserSession()
      })
    } catch (err) {
      console.error('Failed to save to IndexedDB, falling back to LocalStorage', err)
      localStorage.setItem(key, JSON.stringify({
        data,
        timestamp: Date.now(),
        sessionId: useBrowserSession()
      }))
    }
  }

  const retrieve = async (key: string) => {
    try {
      const data = await get(key)
      if (data) return data
    } catch (err) {
      console.error('Failed to retrieve from IndexedDB', err)
    }
    const local = localStorage.getItem(key)
    return local ? JSON.parse(local) : null
  }

  const useBrowserSession = () => {
    let session = localStorage.getItem('arrow_tech_session')
    if (!session) {
      session = Math.random().toString(36).substring(2, 15)
      localStorage.setItem('arrow_tech_session', session)
    }
    return session
  }

  return { save, retrieve, useBrowserSession }
}
