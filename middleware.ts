import { NextRequestWithAuth, withAuth } from 'next-auth/middleware'
import { NextFetchEvent, NextResponse } from 'next/server'
import { getToken, JWT } from 'next-auth/jwt'
import { forceTokenRefresh, isTokenExpired, isTokenExpiringSoon } from './app/auth/refreshAccessToken'

const now = new Date()

interface TokenUser extends JWT {
    groups?: string[];
    accessToken?: string;
    idToken?: string;
    refreshToken?: string;
    expires_at?: number;
    provider?: string;
}


export function middleware(request: NextRequestWithAuth, evnt: NextFetchEvent) {

    
    const authMiddleware = withAuth(

       async function middleware(request) {


        const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET }) as TokenUser;
            if (request.nextUrl.pathname.startsWith('/api/portalAlfa')) {
               
            return rewriteToBackend(token, request)
          }

        }
    )
    return authMiddleware(request, evnt)

}



async function rewriteToBackend(token: string | JWT | null | TokenUser,request: NextRequestWithAuth) {
    if (!request.nextUrl.pathname.startsWith('/api/portalAlfa')) {
        return;
    }
   
    const endpoint = request.nextUrl.pathname.replace("/api/portalAlfa/api/v1", "/api/v1");
    const searchParams = request.nextUrl.searchParams?.toString() ?? "";
    const body = request.method !== 'GET' ? await request.text() : undefined;

    console.log(`🌐 ${request.method} ${process.env.API_URL}${endpoint}?${searchParams}`);

    try {
        const response = await makeApiCall(token, endpoint, searchParams, request.method, body);
        return response;
    } catch (error) {
        console.log('🔄 First API call failed, checking if token refresh is needed...');

        // Check if it's a 401 and we have a Cognito token that can be refreshed
        if (error instanceof Response && error.status === 401 && 
            token && typeof token === 'object' && 
            token.provider === 'cognito' && token.refreshToken) {

            console.log('🚨 401 error with Cognito token - attempting refresh and retry...');

            try {
                // Force refresh the token
                const refreshedTokenData = await forceTokenRefresh(token.refreshToken as string);
                
                // Create updated token object
                const updatedToken = {
                    ...token,
                    ...refreshedTokenData
                };

                console.log('✅ Token refreshed in middleware - retrying API call...');

                // Retry the API call with the refreshed token
                const retryResponse = await makeApiCall(updatedToken, endpoint, searchParams, request.method, body);
                return retryResponse;

            } catch (refreshError) {
                console.error('❌ Token refresh failed in middleware:', refreshError);

                // If token refresh failed, return 401 to force client-side logout
                return NextResponse.json(
                    {
                        message: 'Authentication expired. Please log in again.',
                        code: 'TOKEN_EXPIRED'
                    },
                    { status: 401 }
                );
            }
        } else {
            // Not a 401 or can't refresh - return original error
            throw error;
        }
    }
}

async function makeApiCall(
    token: string | JWT | null | TokenUser,
    endpoint: string,
    searchParams: string,
    method: string,
    body?: string
): Promise<NextResponse> {
    const headers = new Headers();

    // Set authorization header
    if (token && typeof token === 'object' && 'idToken' in token) {
        headers.set('Authorization', `Bearer ${token.idToken}`);
        
        // Check if token is expired or expiring soon
        if (token.expires_at && typeof token.expires_at === 'number') {
            if (isTokenExpired(token.expires_at)) {
                console.log('⚠️  Token is expired');
            } else if (isTokenExpiringSoon(token.expires_at, 5)) {
                console.log('⚠️  Token expiring soon');
            }
        }
    }

    headers.set('Content-Type', 'application/json');

    try {
        const response = await fetch(`${process.env.API_URL}${endpoint}?${searchParams}`, {
            method: method,
            headers: headers,
            body: body
        });

        const contentType = response.headers.get('content-type');

        if (!response.ok) {
            // For error responses, still parse and return properly
            if (contentType?.includes('application/json')) {
                const errorData = await response.json();
                console.error(errorData, response.status)
                return NextResponse.json(errorData, { status: response.status });
            } else {
                const errorText = await response.text();
                console.error(errorText, response.status)
                return new NextResponse(errorText, { status: response.status });
            }
        }

        // For successful responses
        if (contentType?.includes('application/json')) {
            const data = await response.json();
            return NextResponse.json(data, { status: response.status });
        } else {
            const data = await response.text();
            return new NextResponse(data, { status: response.status });
        }

    } catch (error: unknown) {
        console.error('🔥 Network/fetch error:', error);

        if (error instanceof Error) {
            throw new Response(JSON.stringify({
                message: error.message || 'Network error occurred'
            }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        throw new Response(JSON.stringify({
            message: 'An unexpected error occurred'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}



export const config = { 
    matcher: ['/api/portalAlfa/:path*', '/desarrollo/crear_precalculo/:path*']
}
 