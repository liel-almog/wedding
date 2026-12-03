import { createContext, useContext } from 'react'

export const AuthContext = createContext(false)

export function useSignedIn() {
  return useContext(AuthContext)
}
