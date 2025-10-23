// Utility to check if token is about to expire (within 5 minutes)
export function isTokenExpiringSoon(expiresAt: number, bufferMinutes: number = 5): boolean {
  const now = Date.now();
  const bufferTime = bufferMinutes * 60 * 1000; // Convert minutes to milliseconds
  return (expiresAt - now) <= bufferTime;
}

// Utility to check if token is expired
export function isTokenExpired(expiresAt: number): boolean {
  return Date.now() >= expiresAt;
}

export async function refreshAccessToken(token: any) {
  try {
    console.log('🔄 Attempting to refresh access token...');
    
    const url = process.env.COGNITO_ENDPOINT_URL + '/token';
    const body = new URLSearchParams({
      client_id: process.env.COGNITO_CLIENT_ID as string,
      client_secret: process.env.COGNITO_CLIENT_SECRET as string,
      grant_type: 'refresh_token',
      refresh_token: token.refreshToken
    });

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      method: 'POST',
      body: body
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      console.error('❌ Failed to refresh token:', refreshedTokens);
      throw refreshedTokens;
    }

    const newExpiresAt = Date.now() + refreshedTokens.expires_in * 1000;
    console.log('✅ Token refreshed successfully, expires at:', new Date(newExpiresAt));

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      expires_at: newExpiresAt,
      idToken: refreshedTokens.id_token,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
      error: undefined // Clear any previous errors
    };
  } catch (error) {
    console.error('❌ Error refreshing access token:', error);

    return {
      ...token,
      error: 'RefreshAccessTokenError'
    };
  }
}

// Enhanced refresh function that can be called from middleware/RTK Query
export async function forceTokenRefresh(refreshToken: string): Promise<any> {
  try {
    console.log('🔄 Force refreshing token from external call...');
    
    const url = process.env.COGNITO_ENDPOINT_URL + '/token';
    const body = new URLSearchParams({
      client_id: process.env.COGNITO_CLIENT_ID as string,
      client_secret: process.env.COGNITO_CLIENT_SECRET as string,
      grant_type: 'refresh_token',
      refresh_token: refreshToken
    });

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      method: 'POST',
      body: body
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      console.error('❌ Failed to force refresh token:', refreshedTokens);
      throw new Error(`Token refresh failed: ${refreshedTokens.error || 'Unknown error'}`);
    }

    const newExpiresAt = Date.now() + refreshedTokens.expires_in * 1000;
    console.log('✅ Token force refreshed successfully, expires at:', new Date(newExpiresAt));

    return {
      accessToken: refreshedTokens.access_token,
      expires_at: newExpiresAt,
      idToken: refreshedTokens.id_token,
      refreshToken: refreshedTokens.refresh_token
    };
  } catch (error) {
    console.error('❌ Error force refreshing token:', error);
    throw error;
  }
}
