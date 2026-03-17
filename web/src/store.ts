import { create } from "zustand";
import type { Experiment, ExperimentConfig, Run, Learning, Template } from "./types.js";

interface AppState {
  // Navigation
  currentView: "dashboard" | "experiment" | "new-experiment" | "templates";
  selectedExperimentId: string | null;

  // Data
  experiments: Experiment[];
  currentExperiment: Experiment | null;
  currentConfig: ExperimentConfig | null;
  runs: Run[];
  runsTotal: number;
  learnings: Learning[];

  // Wizard pre-fill from template
  wizardTemplate: Template | null;

  // UI state
  loading: boolean;
  error: string | null;

  // Actions
  setView: (view: AppState["currentView"], experimentId?: string | null) => void;
  setExperiments: (experiments: Experiment[]) => void;
  setCurrentExperiment: (experiment: Experiment | null, config?: ExperimentConfig | null) => void;
  updateExperiment: (experiment: Experiment) => void;
  setRuns: (runs: Run[], total: number) => void;
  addRun: (run: Run) => void;
  setLearnings: (learnings: Learning[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  startFromTemplate: (template: Template) => void;
  clearWizardTemplate: () => void;
}

export const useStore = create<AppState>((set) => ({
  currentView: "dashboard",
  selectedExperimentId: null,
  experiments: [],
  currentExperiment: null,
  currentConfig: null,
  runs: [],
  runsTotal: 0,
  learnings: [],
  wizardTemplate: null,
  loading: false,
  error: null,

  setView: (view, experimentId = null) =>
    set({ currentView: view, selectedExperimentId: experimentId }),

  setExperiments: (experiments) => set({ experiments }),

  setCurrentExperiment: (experiment, config = null) =>
    set({ currentExperiment: experiment, currentConfig: config }),

  updateExperiment: (experiment) =>
    set((state) => ({
      experiments: state.experiments.map((e) =>
        e.id === experiment.id ? experiment : e
      ),
      currentExperiment:
        state.currentExperiment?.id === experiment.id
          ? experiment
          : state.currentExperiment,
    })),

  setRuns: (runs, total) => set({ runs, runsTotal: total }),

  addRun: (run) =>
    set((state) => ({
      runs: [run, ...state.runs],
      runsTotal: state.runsTotal + 1,
    })),

  setLearnings: (learnings) => set({ learnings }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  startFromTemplate: (template) =>
    set({ wizardTemplate: template, currentView: "new-experiment" }),

  clearWizardTemplate: () => set({ wizardTemplate: null }),
}));
