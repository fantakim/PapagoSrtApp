import { create } from 'zustand';
import type { FileJob, TranslationProgressEvent } from '@/shared/types';

interface AppStore {
  jobs: FileJob[];
  logs: string[];
  outputFolder: string;
  saveToSourceFolder: boolean;
  isRunning: boolean;
  completedCount: number;
  failedCount: number;
  setOutputFolder: (value: string) => void;
  setSaveToSourceFolder: (value: boolean) => void;
  setJobs: (jobs: FileJob[]) => void;
  setRunning: (value: boolean) => void;
  addFiles: (paths: string[], outputFolder: string, saveToSourceFolder: boolean) => void;
  removeJob: (id: string) => void;
  clearJobs: () => void;
  appendLog: (message: string) => void;
  applyProgress: (event: TranslationProgressEvent) => void;
  resetCounts: () => void;
  failRunningJobs: (message: string) => void;
}

function toOutputPath(sourcePath: string, outputFolder: string, saveToSourceFolder: boolean) {
  const normalized = sourcePath.replace(/\\/g, '/');
  const fileName = normalized.split('/').pop() ?? sourcePath;
  if (saveToSourceFolder) {
    const extensionIndex = sourcePath.lastIndexOf('.');
    if (extensionIndex < 0) {
      return `${sourcePath}-kr`;
    }

    return `${sourcePath.slice(0, extensionIndex)}-kr${sourcePath.slice(extensionIndex)}`;
  }

  return `${outputFolder}\\${fileName}`;
}

export const useAppStore = create<AppStore>((set) => ({
  jobs: [],
  logs: [],
  outputFolder: '',
  saveToSourceFolder: false,
  isRunning: false,
  completedCount: 0,
  failedCount: 0,
  setOutputFolder: (outputFolder) => set({ outputFolder }),
  setSaveToSourceFolder: (saveToSourceFolder) => set({ saveToSourceFolder }),
  setJobs: (jobs) => set({ jobs }),
  setRunning: (isRunning) => set({ isRunning }),
  addFiles: (paths, outputFolder, saveToSourceFolder) =>
    set((state) => {
      const existing = new Set(state.jobs.map((job) => job.sourcePath));
      const newJobs = paths
        .filter((sourcePath) => !existing.has(sourcePath))
        .map((sourcePath) => ({
          id: sourcePath,
          sourcePath,
          outputPath: toOutputPath(sourcePath, outputFolder, saveToSourceFolder),
          status: 'pending' as const,
          progress: 0,
        }));

      return { jobs: [...state.jobs, ...newJobs] };
    }),
  removeJob: (id) => set((state) => ({ jobs: state.jobs.filter((job) => job.id !== id) })),
  clearJobs: () => set({ jobs: [] }),
  appendLog: (message) => set((state) => ({ logs: [...state.logs, message].slice(-200) })),
  applyProgress: (event) =>
    set((state) => ({
      jobs: state.jobs.map((job) => {
        if (job.sourcePath !== event.sourcePath) {
          return job;
        }

        if (event.type === 'job-started') {
          return { ...job, status: 'running', progress: 0, outputPath: event.outputPath ?? job.outputPath, error: undefined };
        }

        if (event.type === 'group-translated') {
          const progress = event.currentGroup && event.totalGroups
            ? Math.round((event.currentGroup / event.totalGroups) * 100)
            : job.progress;

          return { ...job, status: 'running', progress };
        }

        if (event.type === 'job-succeeded') {
          return { ...job, status: 'success', progress: 100, outputPath: event.outputPath ?? job.outputPath };
        }

        if (event.type === 'job-failed') {
          return { ...job, status: 'failure', outputPath: event.outputPath ?? job.outputPath, error: event.message };
        }

        return job;
      }),
      logs: [...state.logs, `${new Date().toLocaleTimeString()}  ${event.message}`].slice(-200),
      completedCount: event.type === 'job-succeeded' ? event.completedJobs ?? state.completedCount : state.completedCount,
      failedCount: event.type === 'job-failed' ? state.failedCount + 1 : state.failedCount,
    })),
  resetCounts: () => set({ completedCount: 0, failedCount: 0, logs: [] }),
  failRunningJobs: (message) =>
    set((state) => {
      const affected = state.jobs.filter((job) => job.status === 'pending' || job.status === 'running');

      return {
        jobs: state.jobs.map((job) =>
          job.status === 'pending' || job.status === 'running' ? { ...job, status: 'failure', error: message } : job,
        ),
        logs: [...state.logs, `${new Date().toLocaleTimeString()}  ${message}`].slice(-200),
        failedCount: state.failedCount + affected.length,
      };
    }),
}));
