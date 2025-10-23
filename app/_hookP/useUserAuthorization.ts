// hooks/useUserAuthorization.ts
import { useState, useEffect } from 'react';
import { useSession } from './useSession';
import { checkUserAuthorization } from '../_utils/apiClient'; 

interface UserData {
    id: number;
    username: string;
    email: string;
    companyRut: string;
    isActive: boolean;
}

interface AuthStatus {
    isLoading: boolean;
    isAuthorized: boolean;
    userExists: boolean;
    userData: UserData | null;
    error: string | null;
}

export function useUserAuthorization() {
    const { 
        session, 
        isAuthenticated, 
        isLoading: sessionLoading,
    } = useSession();
    
    const [authStatus, setAuthStatus] = useState<AuthStatus>({
        isLoading: false,
        isAuthorized: true,
        userExists: true,
        userData: null,
        error: null
    });

    useEffect(() => {
        if (sessionLoading) {
            setAuthStatus(prev => ({ ...prev, isLoading: true }));
            return;
        }

        if (!isAuthenticated || !session) {
            setAuthStatus({
                isLoading: false,
                isAuthorized: false,
                userExists: false,
                userData: null,
                error: 'No hay sesión activa'
            });
            return;
        }

        // Modo desarrollo: mock simple
        if (process.env.NODE_ENV === 'development' && 
            process.env.NEXT_PUBLIC_USE_DEV_AUTH === 'true') {
            setAuthStatus({
                isLoading: false,
                isAuthorized: true,
                userExists: true,
                userData: {
                    id: 1,
                    username: session.user?.name || 'Usuario Dev',
                    email: session.user?.email || 'dev@alfa.cl',
                    companyRut: session.user?.rutCompany || '96611930-6',
                    isActive: true
                },
                error: null
            });
            return;
        }

        // Producción: Validar con backend
        const checkAuth = async () => {
            setAuthStatus(prev => ({ ...prev, isLoading: true }));
            
            try {
                const result = await checkUserAuthorization();

                setAuthStatus({
                    isLoading: false,
                    isAuthorized: result.isAuthorized,
                    userExists: result.userExists,
                    userData: result.userData,
                    error: null
                });

            } catch (error) {
                setAuthStatus({
                    isLoading: false,
                    isAuthorized: false,
                    userExists: false,
                    userData: null,
                    error: error instanceof Error ? error.message : 'Error desconocido'
                });
            }
        };

        checkAuth();
        
    }, [session, isAuthenticated, sessionLoading]);

    return authStatus;
}