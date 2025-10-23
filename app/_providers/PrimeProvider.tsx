'use client'

import { PrimeReactProvider, addLocale, locale } from 'primereact/api'
import React from 'react'
import primeReactLocaleEs from '@/public/locales/primereact-es.json'

interface Props {
  children?: React.ReactNode
}

export const PrimeProvider = ({ children }: Props): React.ReactNode => {

  
  addLocale('es', primeReactLocaleEs.es )


  return <PrimeReactProvider value={{locale: 'es', hideOverlaysOnDocumentScrolling: false}}>{children}</PrimeReactProvider>
}
