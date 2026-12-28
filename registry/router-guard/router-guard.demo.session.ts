import type { IDemoSession } from "./router-guard.demo.interface";

export function createDemoSession(): IDemoSession {
  let isSignedIn = false;
  let loadCount = 0;
  return {
    isSignedIn: () => isSignedIn,
    setSignedIn: (next) => {
      isSignedIn = next;
    },
    getLoadCount: () => loadCount,
    countLoad: () => {
      loadCount += 1;
    },
  };
}
