import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PublicSiteBootstrap } from '@shared/types';

interface SiteContextValue {
  data: PublicSiteBootstrap | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

async function fetchBootstrapPayload(): Promise<PublicSiteBootstrap> {
  const res = await fetch('/api/public/bootstrap');
  if (!res.ok) {
    throw new Error(`Unable to load academy portal data (${res.status}).`);
  }
  return (await res.json()) as PublicSiteBootstrap;
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicSiteBootstrap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const json = await fetchBootstrapPayload();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach academy server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchBootstrapPayload()
      .then((json) => {
        if (active) {
          setData(json);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to reach academy server.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SiteContext.Provider value={{ data, loading, error, refresh }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSiteData must be used within SiteProvider');
  return ctx;
}
