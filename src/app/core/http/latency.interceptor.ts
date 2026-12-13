import { HttpInterceptorFn } from '@angular/common/http';
import { isDevMode } from '@angular/core';
import { delay } from 'rxjs';

/** Artificial network delay so the loading states are visible against a local mock API. */
const DEV_LATENCY_MS = 400;

/**
 * HTTP interceptor: every request passes through it.
 * In development it delays responses to simulate a real network.
 */
export const latencyInterceptor: HttpInterceptorFn = (req, next) =>
  isDevMode() ? next(req).pipe(delay(DEV_LATENCY_MS)) : next(req);
