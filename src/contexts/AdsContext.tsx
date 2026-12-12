import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { isAdCurrentlyScheduled } from '@/src/lib/adSecurity';
import type { AdPlacement, Advertisement } from '@/src/types/database';

interface AdsContextValue {
  ads: Advertisement[];
  loading: boolean;
  getAdsForPlacement: (placement: AdPlacement) => Advertisement[];
  refreshAds: () => Promise<void>;
}

const AdsContext = createContext<AdsContextValue>({
  ads: [],
  loading: false,
  getAdsForPlacement: () => [],
  refreshAds: async () => {},
});

export function AdsProvider({ children }: { children: React.ReactNode }) {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(Boolean(supabase));

  const refreshAds = useCallback(async () => {
    if (!supabase) {
      setAds([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('advertisements')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      setAds([]);
      setLoading(false);
      return;
    }

    const nowMs = Date.now();
    const activeScheduled = ((data as Advertisement[]) || []).filter((item) =>
      isAdCurrentlyScheduled(item, nowMs)
    );
    setAds(activeScheduled);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshAds();
  }, [refreshAds]);

  const getAdsForPlacement = useCallback(
    (placement: AdPlacement) => {
      const nowMs = Date.now();
      return ads.filter(
        (ad) => ad.placement === placement && isAdCurrentlyScheduled(ad, nowMs)
      );
    },
    [ads]
  );

  return (
    <AdsContext.Provider value={{ ads, loading, getAdsForPlacement, refreshAds }}>
      {children}
    </AdsContext.Provider>
  );
}

export function useAds() {
  return useContext(AdsContext);
}
