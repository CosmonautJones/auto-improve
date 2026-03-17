import { useEffect, useCallback } from "react";
import { useStore } from "../store.js";
import * as api from "../api.js";

export function useExperiment(experimentId: string | null) {
  const {
    setCurrentExperiment,
    setRuns,
    setLearnings,
    setLoading,
    setError,
  } = useStore();

  const load = useCallback(async () => {
    if (!experimentId) {
      setCurrentExperiment(null);
      return;
    }

    setLoading(true);
    try {
      const [{ experiment, config }, { runs, total }, learnings] = await Promise.all([
        api.getExperiment(experimentId),
        api.listRuns(experimentId),
        api.listLearnings(experimentId),
      ]);
      setCurrentExperiment(experiment, config);
      setRuns(runs, total);
      setLearnings(learnings);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load experiment");
    } finally {
      setLoading(false);
    }
  }, [experimentId, setCurrentExperiment, setRuns, setLearnings, setLoading, setError]);

  useEffect(() => {
    load();
  }, [load]);

  return { reload: load };
}
