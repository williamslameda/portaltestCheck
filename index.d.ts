export {};

declare global {
  interface Window {
    store: EnhancedStore<RootState>;
  }
}