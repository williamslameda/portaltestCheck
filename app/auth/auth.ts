// lib/auth.ts
import NextAuth, { Session, DefaultSession } from 'next-auth'
import AzureADProvider from 'next-auth/providers/azure-ad'
import CognitoProvider from 'next-auth/providers/cognito'
import jwt_decode from 'jwt-decode';
import moment from 'moment';
import { refreshAccessToken, isTokenExpiringSoon } from './refreshAccessToken';

export const authOptions = {
  session: {
    strategy: 'jwt' as const,
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 5 * 60,
  },
  providers: [
    // Microsoft/Azure AD Provider
    AzureADProvider({
      clientId: process.env.MICROSOFT_CLIENT_ID ?? '',
      clientSecret: process.env.MICROSOFT_CLIENT_SECRET ?? '',
      tenantId: "common",
      authorization: {
        params: {
          scope: "openid profile email User.Read"
        }
      }
    }),
    // Cognito Provider
    CognitoProvider({
      clientId: process.env.COGNITO_CLIENT_ID ?? '',
      clientSecret: process.env.COGNITO_CLIENT_SECRET ?? '',
      issuer: process.env.COGNITO_ISSUER ?? '',
      authorization: {
        params: {
          lang: 'es'
        }
      }
    })
  ],
  callbacks: {
    async signIn({ user, account, profile }: { user: any, account: any, profile?: any }) {
      
      if (account.provider === 'azure-ad') {
        try {
          await syncUserWithCognito(user, profile);
          return true;
        } catch (error) {
          console.error('Error syncing user with Cognito:', error);
          return true;
        }
      }
      return true;
    },

    async jwt({ token, account, profile, user }: { token: any, account: any, profile?: any, user?: any }) {
      if (account != null) {
        
        if (token.provider && token.provider !== account.provider) {
          token = { sub: token.sub }; 
        }
        
        token.provider = account.provider;
        
        if (account.provider === 'cognito') {
          
          const decodedJWt = jwt_decode(account.id_token) as any
          token.groups = decodedJWt['cognito:groups'] ?? []
          token.rutCompany = decodedJWt['custom:rut_company'] ?? ""
          
          token.profileId = decodedJWt['custom:perfil'] ?? decodedJWt['custom:profile_id'] ?? ''
          
          token.refreshToken = account.refresh_token;
          token.accessToken = account.access_token
          token.idToken = account.id_token
          token.expires_at = account.expires_at * 1000
          
          token.email = user.email
          token.name = user.name
          
        } else if (account.provider === 'azure-ad') {
          
          token.accessToken = account.access_token
          token.refreshToken = account.refresh_token
          token.expires_at = account.expires_at * 1000
          token.groups = []
          token.rutCompany = ""
          
          token.email = user.email || profile?.email
          token.name = user.name || profile?.name
          token.idToken = account.id_token
          
          try {
            const backendUrl = process.env.API_URL || 'https://localhost:5001'
            
            console.log('🔍 Obteniendo perfil para:', token.email)
            console.log('🌐 Backend URL:', backendUrl)
            
            const response = await fetch(`${backendUrl}/api/v1/users/mis-permisos`, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${account.id_token}`, 
                'Content-Type': 'application/json'
              }
            })

            if (response.ok) {
              const permissions = await response.json()
              
              token.profileId = permissions.perfil || permissions.Perfil
              
              console.log('✅ Perfil obtenido:', token.profileId)
            } else {
              const errorText = await response.text()
              console.warn('⚠️ No se pudo obtener el perfil del backend:', response.status, errorText)
              token.profileId = 'Ingeniero'
            }
          } catch (error) {
            console.error('❌ Error obteniendo perfil del backend:', error)
            token.profileId = 'Ingeniero' 
          }
        }
      }

      if (token.provider === 'cognito' && token.expires_at) {
        if (isTokenExpiringSoon(token.expires_at, 15)) {
          console.log('🚨 Token expiring soon, refreshing proactively...');
          const newToken = await refreshAccessToken(token);
          if (newToken.error) {
            console.error('❌ Proactive token refresh failed:', newToken.error);
            token.error = 'TokenExpired';
            return token;
          }
          console.log('✅ Proactive token refresh successful');
          return newToken;
        }
      }

      if (token.provider === 'azure-ad' && token.expires_at) {
        const minutesRemaining = moment(token.expires_at).diff(moment(), 'minutes')
        if (minutesRemaining <= 0) {
          console.log('⏰ Microsoft token expired - user needs to re-authenticate');
          token.error = 'TokenExpired'
        }
      }

      return await Promise.resolve(token)
    },

    session: async ({ session, token }: { token: any, session: any }) => {
      
      session.user.profileId = token.profileId
      
      session.accessToken = token.accessToken
      session.idToken = token.idToken
      session.user.groups = token.groups || []
      session.user.rutCompany = token.rutCompany || ""
      session.user.provider = token.provider
      session.user.isExpired = new Date(token.expires_at || 0) < new Date()
      session.user.expiresAt = token.expires_at || 0
      
      if (token.email) {
        session.user.email = token.email
      }
      if (token.name) {
        session.user.name = token.name
      }
      
      if (token.error) {
        session.error = token.error
      }

      return await Promise.resolve(session)
    }
  },
  
  events: {
    async signOut({ token }: { token: any }) {
      console.log(`👋 User signed out - Provider: ${token?.provider}`);
    },
    async session({ session, token }: { session: any, token: any }) {
      console.log(`📋 Session accessed - Provider: ${token?.provider}, Email: ${session?.user?.email}`);
    }
  }
}

async function syncUserWithCognito(user: any, profile: any) {
  try {
    const cognitoUser = await createOrUpdateCognitoUser({
      email: user.email,
      name: user.name,
      microsoftId: user.id,
    });
    return cognitoUser;
  } catch (error) {
    console.error('Error creating/updating user in Cognito:', error);
    throw error;
  }
}

async function createOrUpdateCognitoUser(userData: any) {
  return userData;
}