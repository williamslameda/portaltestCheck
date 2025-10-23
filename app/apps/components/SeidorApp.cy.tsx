import React from 'react'
import SeidorApp from './SeidorApp'
import { PrimeReactProvider } from 'primereact/api'
import { SeidorApplication } from '@/app/models/App'

describe('<SeidorApp />', () => {
  it('renders', () => {
    // see: https://on.cypress.io/mounting-react
    
    cy.mount(
        <SeidorApp app='factoring' />
    )
    
  })

  it('should show Facting with app Factoring', () => {
    // see: https://on.cypress.io/mounting-react

    
    cy.intercept('/api/apps', {
      body: [
        {
          active: true,
          description: 'description',
          group: 'factoring',
          link: 'https://',
          name: 'Factoring'
        }
      ] as SeidorApplication []
    }).as('appsEndpoint')
    
    cy.mount(
        <SeidorApp app='factoring' />
    )

    
    cy.wait('@appsEndpoint')

    cy.get('.p-card-title').should('have.text', 'Factoring')
    
  })

  it('should no show card on invalid app', () => {
    // see: https://on.cypress.io/mounting-react
    
    cy.intercept('/api/apps', {
      body: [
        {
          active: true,
          description: 'description',
          group: 'factoring',
          link: 'https://',
          name: 'Factoring'
        }
      ] as SeidorApplication []
    }).as('appsEndpoint')
    


    cy.mount(
        <SeidorApp app='invalid' />
    )

     
    cy.wait('@appsEndpoint')

    cy.get('.p-card').should('not.exist')
    
  })
})