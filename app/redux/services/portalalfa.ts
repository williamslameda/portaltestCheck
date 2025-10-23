import { createApi, fetchBaseQuery, retry } from '@reduxjs/toolkit/query/react'
import { getSession, signOut } from 'next-auth/react'
 
const isTestEnvironment = () => {
    return process.env.NODE_ENV === 'test' ||
           process.env.JEST_WORKER_ID !== undefined ||
           typeof jest !== 'undefined' ||
           typeof cy !== 'undefined' || 
           typeof window !== 'undefined' && window.Cypress ||
           process.env.CYPRESS !== undefined 
}
 
const BASE_URL = '/api/portalAlfa'
 
const prepareHeadersSafely = async (headers: any) => {
    if (isTestEnvironment()) {
        return headers
    }
 
    try {
        const session = await getSession()
        if (session?.idToken) {
            headers.set('authorization', `Bearer ${session.idToken}`)
            
            // Log token status for debugging
            if (session.user?.expiresAt) {
                const expiresAt = new Date(session.user.expiresAt)
                const now = new Date()
                const minutesUntilExpiry = Math.floor((expiresAt.getTime() - now.getTime()) / (1000 * 60))
                
                if (minutesUntilExpiry <= 0) {
                    console.log('⚠️  RTK Query - Token is expired')
                } else if (minutesUntilExpiry <= 5) {
                    console.log(`⚠️  RTK Query - Token expires in ${minutesUntilExpiry} minutes`)
                }
            }
        }
    } catch (error) {
        console.error('RTK Query - Error getting session:', error)
    }
   
    return headers
}

// Base query function that handles token refresh automatically through middleware
const baseQuery = fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: prepareHeadersSafely,
})

// Enhanced base query with retry logic - simplified for better type compatibility
const baseQueryWithRetry: typeof baseQuery = async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions)

    // If we get a 401 error, try once more after a short delay
    // The middleware will handle the token refresh automatically
    if (result.error && result.error.status === 401) {
        console.log('🔄 RTK Query - Got 401 error, retrying request (middleware will refresh token)')

        // Short delay to allow middleware token refresh to complete
        await new Promise(resolve => setTimeout(resolve, 1000))

        result = await baseQuery(args, api, extraOptions)

        if (result.error && result.error.status === 401) {
            console.log('❌ RTK Query - Still getting 401 after retry')

            const errorData = result.error.data as any
            if (errorData?.code === 'TOKEN_EXPIRED') {
                console.log('🚨 RTK Query - Token expired, forcing logout')
                signOut({ callbackUrl: '/' })
            }
        } else {
            console.log('✅ RTK Query - Retry successful after token refresh')
        }
    }

    return result
}
 
export const portalAlfa = createApi({
    reducerPath: 'portalAlfa',
    baseQuery: baseQueryWithRetry,
    tagTypes: [
        'Banks',
        'Branches',
        'BusinessPartners',
        'Currencies',
        'Items',
        'PartnerGroups',
        'Precalculo',
        'Projects',
        'Users',
        'Warehouses',
        'Precalculos',
        'Usuarios',
        'OrdenesCalidad'
    ],
    endpoints: () => ({
    })
})