// This function is web-only as native doesn't currently support server (or build-time) rendering.
//E:\Freshify\FreshiFy_Mobile_App_frontend\components\useClientOnlyValue.ts
export function useClientOnlyValue<S, C>(server: S, client: C): S | C {
  return client;
}

