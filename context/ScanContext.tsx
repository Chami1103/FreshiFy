import React, { createContext, useContext, useState, ReactNode } from "react";

type Scan = {
  id: string;
  type: "image" | "sensor";
  food: string;
  status: string;
  nh3?: number;
  date: string;
};

type ScanContextType = {
  scans: Scan[];
  addScan: (scan: Scan) => void;
};

const ScanContext = createContext<ScanContextType | undefined>(undefined);

export function ScanProvider({ children }: { children: ReactNode }) {
  const [scans, setScans] = useState<Scan[]>([]);

  const addScan = (scan: Scan) => {
    setScans((prev) => [scan, ...prev]);
  };

  return (
    <ScanContext.Provider value={{ scans, addScan }}>
      {children}
    </ScanContext.Provider>
  );
}

export function useScans() {
  const ctx = useContext(ScanContext);
  if (!ctx) throw new Error("useScans must be used within a ScanProvider");
  return ctx;
}
