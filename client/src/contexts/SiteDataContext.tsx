import React, { createContext, useContext, useEffect } from "react";
import { SiteData } from "@/types/site";
import { initialSiteData } from "@/data/initialSiteData";

/**
 * Site content comes only from client/src/data/initialSiteData.ts, which is
 * edited in the repository and published by the deploy. There is no in-browser
 * editor, so every visitor sees the same content.
 */

// Left in some browsers by the admin panel this site used to have.
const LEGACY_STORAGE_KEYS = [
  "alpha_site_data_v2",
  "alpha_admin_passcode_hash",
  "alpha_github_pat",
];

interface SiteDataContextType {
  siteData: SiteData;
}

const SiteDataContext = createContext<SiteDataContextType>({ siteData: initialSiteData });

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    try {
      LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
      sessionStorage.removeItem("alpha_admin_authenticated");
    } catch {
      /* storage unavailable: nothing to clean up */
    }
  }, []);

  return (
    <SiteDataContext.Provider value={{ siteData: initialSiteData }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
