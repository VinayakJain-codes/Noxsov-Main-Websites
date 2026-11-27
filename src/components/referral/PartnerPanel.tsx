import { Handshake } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./PartnerPanel.module.css";

export function PartnerPanel({ children }: { children: ReactNode }) {
  return (
    <div className={styles.panel}>
      <div className={styles.orbits} aria-hidden="true" />
      <div className="relative z-10">
        <div className="mb-6 flex items-center gap-3 text-sm font-medium text-teal-200">
          <Handshake size={22} aria-hidden="true" /> NOXSOV Partner Portal
        </div>
        {children}
      </div>
    </div>
  );
}
