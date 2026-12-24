import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

const mockRegister = vi.fn();
const mockCheckCompatibility = vi.fn();
const mockRequestUpdate = vi.fn();
const mockWaitForControllerChange = vi.fn();

vi.mock('@/lib/offline/serviceWorkerProtocol', () => ({
  registerServiceWorker: () => mockRegister(),
  checkServiceWorkerCompatibility: () => mockCheckCompatibility(),
  requestServiceWorkerUpdate: (reg: ServiceWorkerRegistration) => mockRequestUpdate(reg),
  waitForControllerChange: () => mockWaitForControllerChange(),
}));

import ServiceWorkerIntegrity from '@/components/offline/ServiceWorkerIntegrity';
import { APP_RELEASE_VERSION } from '@/lib/offline/release';

const SW_RELOAD_GUARD_KEY = 'cryptoviz_sw_reload_attempted_for';

describe('ServiceWorkerIntegrity reload-loop safeguard', () => {
  const originalReloadDescriptor = Object.getOwnPropertyDescriptor(window, 'location');
  const reloadSpy = vi.fn();
  const originalServiceWorkerDescriptor = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');

  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...window.location, reload: reloadSpy },
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    window.sessionStorage.clear();
    if (originalReloadDescriptor) {
      Object.defineProperty(window, 'location', originalReloadDescriptor);
    }
    if (originalServiceWorkerDescriptor) {
      Object.defineProperty(navigator, 'serviceWorker', originalServiceWorkerDescriptor);
    } else {
      Reflect.deleteProperty(navigator, 'serviceWorker');
    }
  });

  it('unregisters stale service workers and clears cryptoviz caches in development without reloading', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    const unregister = vi.fn(async () => true);
    const deleteCache = vi.fn(async () => true);

    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { getRegistrations: vi.fn(async () => [{ unregister }]) },
    });
    Object.defineProperty(window, 'caches', {
      configurable: true,
      value: {
        keys: vi.fn(async () => ['cryptoviz-old', 'other-cache']),
        delete: deleteCache,
      },
    });

    render(<ServiceWorkerIntegrity />);

    await waitFor(() => {
      expect(unregister).toHaveBeenCalledOnce();
    });
    expect(deleteCache).toHaveBeenCalledWith('cryptoviz-old');
    expect(deleteCache).not.toHaveBeenCalledWith('other-cache');
    expect(mockRegister).not.toHaveBeenCalled();
    expect(reloadSpy).not.toHaveBeenCalled();
  });

  it('reloads at most once per session per release when a service worker mismatch persists in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const registration = { update: vi.fn(async () => undefined) } as unknown as ServiceWorkerRegistration;
    mockRegister.mockResolvedValue(registration);
    mockCheckCompatibility.mockResolvedValue({ compatible: false });
    mockWaitForControllerChange.mockResolvedValue(undefined);
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const first = render(<ServiceWorkerIntegrity />);
    await waitFor(() => {
      expect(reloadSpy).toHaveBeenCalledTimes(1);
    });
    expect(window.sessionStorage.getItem(SW_RELOAD_GUARD_KEY)).toBe(APP_RELEASE_VERSION);
    first.unmount();

    // Simulate a full page reload remounting the component while mismatch persists
    render(<ServiceWorkerIntegrity />);
    await waitFor(() => {
      expect(mockCheckCompatibility).toHaveBeenCalledTimes(2);
    });
    expect(reloadSpy).toHaveBeenCalledTimes(1);
    warnSpy.mockRestore();
  });

  it('clears the reload guard when the service worker is compatible', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    window.sessionStorage.setItem(SW_RELOAD_GUARD_KEY, APP_RELEASE_VERSION);
    mockRegister.mockResolvedValue({ update: vi.fn() });
    mockCheckCompatibility.mockResolvedValue({ compatible: true });

    render(<ServiceWorkerIntegrity />);

    await waitFor(() => {
      expect(window.sessionStorage.getItem(SW_RELOAD_GUARD_KEY)).toBeNull();
    });
    expect(reloadSpy).not.toHaveBeenCalled();
  });
});
