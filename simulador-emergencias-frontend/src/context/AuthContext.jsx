import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../config/supabase'
import { api } from '../services/Api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileError, setProfileError] = useState('')

  useEffect(() => {
    let current = true
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (!current) return
      setUser(session?.user ?? null)
      if (error) setProfileError('No se pudo recuperar la sesión. Inicia sesión de nuevo.')
      if (!session) setLoading(false)
    }).catch(() => { if (current) setLoading(false) })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (!session) {
        setProfile(null)
        setProfileError('')
        setLoading(false)
      } else {
        setLoading(true)
      }
    })
    return () => { current = false; subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    let current = true
    if (!user) return undefined
    setProfile(null)
    setProfileError('')
    api.me().then(({ profile: currentProfile }) => {
      if (current) setProfile(currentProfile)
    }).catch((error) => {
      if (current) setProfileError(error.status === 403 ? error.message : 'No se pudo verificar tu autorización. Revisa la conexión e inténtalo de nuevo.')
    }).finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [user])

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) throw error
    return data
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUser(null)
    setProfile(null)
  }

  return <AuthContext.Provider value={{ user, profile, loading, profileError, signIn, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth() { return useContext(AuthContext) }
