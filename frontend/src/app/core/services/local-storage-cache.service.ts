import { Injectable } from '@angular/core';

interface CachePayload<T> {
  timestamp: number;
  ttlMs: number;
  data: T;
}

@Injectable({
  providedIn: 'root',
})
export class LocalStorageCacheService {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;

      const parsed: CachePayload<T> = JSON.parse(raw);
      const isExpired = Date.now() - parsed.timestamp > parsed.ttlMs;

      if (isExpired) {
        this.remove(key);
        return null;
      }

      return parsed.data;
    } catch {
      this.remove(key);
      return null;
    }
  }

  set<T>(key: string, data: T, ttlMs: number): void {
    try {
      const payload: CachePayload<T> = {
        timestamp: Date.now(),
        ttlMs,
        data,
      };
      localStorage.setItem(key, JSON.stringify(payload));
    } catch (e) {
      console.warn(`[LocalStorageCacheService] Problem z zapisem klucza: ${key}`, e);
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn(`[LocalStorageCacheService] Problem z usunięciem klucza: ${key}`, e);
    }
  }

  clear(): void {
    try {
      localStorage.clear();
    } catch (e) {
      console.warn('[LocalStorageCacheService] Problem z czyszczeniem localStorage', e);
    }
  }
}
