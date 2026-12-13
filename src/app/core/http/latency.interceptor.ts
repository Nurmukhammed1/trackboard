import { HttpInterceptorFn } from '@angular/common/http';
import { isDevMode } from '@angular/core';
import { delay } from 'rxjs';

/** Artificial network delay (ms) so loading states are visible in development. */
const DEV_LATENCY_MS = 600;

/**
 * Interceptor: a function every HTTP request passes through.
 * Here it slows responses down in dev mode to simulate a real network.
 */
export const latencyInterceptor: HttpInterceptorFn = (req, next) =>
  isDevMode() ? next(req).pipe(delay(DEV_LATENCY_MS)) : next(req);
