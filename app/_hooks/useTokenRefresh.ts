import { useSession, signOut } from 'next-auth/react'
import { useEffect, useCallback } from 'react'
import { isTokenExpiringSoon, isTokenExpired } from '../auth/refreshAccessToken'

export function useTokenRefresh() {
    const { data: session, update } = useSession()

    const checkAndRefreshToken = useCallback(async () => {
        if (!session?.user?.expiresAt || session?.user?.provider !== 'cognito') {
            return
        }

        // Check if there's a session error indicating auth failure
        if (session.error === 'TokenExpired' || session.error === 'RefreshAccessTokenError') {
            console.log('🚨 Session has auth error, forcing logout:', session.error)
            await signOut({ callbackUrl: '/' })
            return
        }

        const expiresAt = session.user.expiresAt as number

        // Check if token is expired
        if (isTokenExpired(expiresAt)) {
            console.log('🚨 Token is expired - attempting refresh')
            try {
                const updatedSession = await update() // This will trigger the JWT callback and refresh the token

                // Check if the refresh resulted in an error
                if (updatedSession?.error === 'TokenExpired' || updatedSession?.error === 'RefreshAccessTokenError') {
                    console.log('❌ Token refresh failed, forcing logout')
                    await signOut({ callbackUrl: '/' })
                    return
                }

                console.log('✅ Session updated successfully')
            } catch (error) {
                console.error('❌ Failed to update session, forcing logout:', error)
                await signOut({ callbackUrl: '/' })
            }
        }
        // Check if token is expiring soon (within 10 minutes)
        else if (isTokenExpiringSoon(expiresAt, 10)) {
            console.log('🟡 Token expiring soon - refreshing proactively')
            try {
                const updatedSession = await update() // This will trigger the JWT callback and refresh the token

                // Check if the refresh resulted in an error
                if (updatedSession?.error === 'TokenExpired' || updatedSession?.error === 'RefreshAccessTokenError') {
                    console.log('❌ Proactive token refresh failed, forcing logout')
                    await signOut({ callbackUrl: '/' })
                    return
                }

                console.log('✅ Session refreshed proactively')
            } catch (error) {
                console.error('❌ Failed to refresh session proactively:', error)
                // Don't force logout on proactive refresh failure, just log the error
            }
        }
    }, [session, update])

    // Check token every 5 minutes
    useEffect(() => {
        if (!session) return

        const interval = setInterval(checkAndRefreshToken, 5 * 60 * 1000) // 5 minutes

        // Also check immediately
        checkAndRefreshToken()

        return () => clearInterval(interval)
    }, [checkAndRefreshToken, session])

    return {
        isExpired: session?.user?.expiresAt ? isTokenExpired(session.user.expiresAt as number) : false,
        isExpiringSoon: session?.user?.expiresAt ? isTokenExpiringSoon(session.user.expiresAt as number, 10) : false,
        refreshSession: checkAndRefreshToken
    }
}