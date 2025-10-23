'use client'

import React from 'react'
import { useTokenRefresh } from '../_hooks/useTokenRefresh'

interface Props {
  children?: React.ReactNode
}

export const TokenRefreshWrapper = ({ children }: Props): React.ReactNode => {

  useTokenRefresh()
  
  return <>{children}</>
}