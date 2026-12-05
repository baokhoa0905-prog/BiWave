"use client";

import { useCallback, useEffect, useState } from "react";
import type { BiWaveData } from "@/types";
import { EMPTY_DATA, loadData, saveData } from "./storage";

export function useBiWaveData() {
  const [data, setData] = useState<BiWaveData>(EMPTY_DATA);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setData(loadData());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveData(data);
  }, [data, ready]);

  const update = useCallback((updater: (current: BiWaveData) => BiWaveData) => {
    setData((current) => updater(current));
  }, []);

  return { data, setData, update, ready };
}
