import React, { createContext, useContext, useMemo, useState } from 'react';

import type { CheckInDraft } from '../api/types';

const defaultDraft: CheckInDraft = {
  sleepScore: 7,
  stressLevel: 4,
  symptomFlags: [],
};

type CheckInContextValue = {
  draft: CheckInDraft;
  setDraft: React.Dispatch<React.SetStateAction<CheckInDraft>>;
  resetDraft: () => void;
};

const CheckInContext = createContext<CheckInContextValue | null>(null);

export function CheckInProvider({ children }: React.PropsWithChildren) {
  const [draft, setDraft] = useState<CheckInDraft>(defaultDraft);

  const value = useMemo<CheckInContextValue>(
    () => ({
      draft,
      setDraft,
      resetDraft: () => setDraft(defaultDraft),
    }),
    [draft],
  );

  return <CheckInContext.Provider value={value}>{children}</CheckInContext.Provider>;
}

export function useCheckInDraft() {
  const context = useContext(CheckInContext);

  if (!context) {
    throw new Error('useCheckInDraft must be used within CheckInProvider');
  }

  return context;
}
