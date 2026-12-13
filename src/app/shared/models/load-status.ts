/**
 * Lifecycle of any asynchronous request.
 * Every store uses this type, so the UI handles async data the same way everywhere:
 * idle -> loading -> success | error
 */
export type LoadStatus = 'idle' | 'loading' | 'success' | 'error';
