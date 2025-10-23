import { AnyAction, configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import { portalAlfa } from './services/portalAlfa'



export function getStore () {
  return  configureStore({
    reducer: {
      portalAlfa: portalAlfa.reducer
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat( portalAlfa.middleware),
  })

}
 

export const store = getStore()

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch

setupListeners(store.dispatch)
