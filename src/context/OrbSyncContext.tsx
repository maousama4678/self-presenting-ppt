import React, { createContext, useContext } from 'react';

export interface OrbSyncContextValue {
  isVoiceActive: boolean;
  isSpeaking: boolean;
  currentSlide: number;
  activeBeatIndex: number;
  splitStage: boolean;
  jumpToBeat: (beatIndex: number) => void;
}

const DEFAULT_ORB_SYNC: OrbSyncContextValue = {
  isVoiceActive: false,
  isSpeaking: false,
  currentSlide: 0,
  activeBeatIndex: 0,
  splitStage: false,
  jumpToBeat: () => {},
};

export const OrbSyncContext = createContext<OrbSyncContextValue>(DEFAULT_ORB_SYNC);

export function useOrbSync(): OrbSyncContextValue {
  return useContext(OrbSyncContext);
}
