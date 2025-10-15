/**
 * Prevent hydration errors when using Expo Router + React Navigation
 * by setting different values for client vs. server.
 *
 * On native apps this just returns the clientValue.
 */
export function useClientOnlyValue<T>(serverValue: T, clientValue: T): T {
  return clientValue;
}

