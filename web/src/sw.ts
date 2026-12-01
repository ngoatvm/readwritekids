/// <reference lib="webworker" />
import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching';
import { clientsClaim } from 'workbox-core';

declare let self: ServiceWorkerGlobalScope;

// Auto-update: take control immediately
self.skipWaiting();
clientsClaim();

// Precache everything the build produces so lessons work offline.
// Lesson audio and illustration packages join the cache with the backend (Milestone 2).
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);
