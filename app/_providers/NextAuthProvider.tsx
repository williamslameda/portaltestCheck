'use client'

import { SessionProvider } from 'next-auth/react'
import React from 'react'
import { TokenRefreshWrapper } from './TokenRefreshWrapper'

interface Props {
  children?: React.ReactNode
}

export const NextAuthProvider = ({ children }: Props): React.ReactNode => {
  return (
    <SessionProvider>
      <TokenRefreshWrapper>
        {children}
      </TokenRefreshWrapper>
    </SessionProvider>
  )
}
