declare module "*.png";
declare module "*.jpg";
declare module "*.jpeg";
declare module "*.mp4";

declare module "../context/ScanContext" {
  import { ReactNode } from "react";

  type Scan = {
    id: string;
    type: "image" | "sensor";
    food: string;
    status: string;
    nh3?: number;
    date: string;
  };

  type Notification = {
    id: string;
    msg: string;
    priority: "high" | "low";
    date: string;
  };

  type ScanContextType = {
    scans: Scan[];
    notifications: Notification[];
    addScan: (scan: Scan) => void;
  };

  export const ScanProvider: ({ children }: { children: ReactNode }) => JSX.Element;
  export const useScans: () => ScanContextType;
}
