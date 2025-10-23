// hooks/useSession.ts
import { useSession as useNextAuthSession } from 'next-auth/react'

export function useSession() {
  const { data: session, status } = useNextAuthSession()
  
  return {
    // Sesión completa
    session,
    
    // Usuario básico
    user: session?.user,
    email: session?.user?.email,
    name: session?.user?.name,
    
    profileId: session?.user?.profileId,
    
    isManager: session?.user?.profileId === 'Manager',
    isLeader: session?.user?.profileId === 'Lider',
    isEngineer: session?.user?.profileId === 'Ingeniero',
    isAdmin: session?.user?.profileId === 'Administrador',
    
    // Estado de autenticación
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
    isUnauthenticated: status === 'unauthenticated',
    
    // Tokens para el backend
    accessToken: session?.accessToken,
    idToken: session?.idToken,
    
    // Otros campos existentes
    groups: session?.user?.groups || [],
    rutCompany: session?.user?.rutCompany || '',
    provider: session?.user?.provider,
    isExpired: session?.user?.isExpired || false,
  }
}