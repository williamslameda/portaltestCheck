// types/next-auth.d.ts
import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    idToken: string
    accessToken: string
    error?: string
    user: {
      token?: string;
      expiresAt: number
      isExpired: boolean
      groups: string[]
      rutCompany: string
      provider?: string | null;
      
      profileId?: string  // "Manager", "Líder", "Ingeniero"
    } & DefaultSession["user"];
  }

  interface User {
    provider?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    profileId?: string
    provider?: string
    accessToken?: string
    refreshToken?: string
    expires_at?: number
    groups?: string[]
    rutCompany?: string
    error?: string
  }
}