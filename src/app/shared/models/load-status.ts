/**
 * Lifecycle of any asynchronous request.
 * Every feature store uses this, so the UI handles all async data the same way.
 */
export type LoadStatus = 'idle' | 'loading' | 'success' | 'error';
