"use client";

import { createContext, useContext, useState } from "react";

const RecordingContext = createContext(null);

// Both demo frames restart together, without resetting the rest of the page.
export function Recording({ children }) {
  const [run, setRun] = useState(0);
  return (
    <RecordingContext.Provider value={{ run, startOver: () => setRun(n => n + 1) }}>
      <main data-mochi-run={run} className="min-h-screen overflow-x-hidden bg-chalk text-ink">
        {children}
      </main>
    </RecordingContext.Provider>
  );
}

export function useRecording() {
  return useContext(RecordingContext);
}
