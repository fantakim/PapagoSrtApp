export type JobStatus = 'pending' | 'running' | 'success' | 'failure';

import type { PapagoLanguageCode } from './languages.js';

export interface FileJob {
  id: string;
  sourcePath: string;
  outputPath: string;
  status: JobStatus;
  progress: number;
  error?: string;
}

export interface OutputOptions {
  outputFolder: string;
  saveToSourceFolder: boolean;
}

export interface StartTranslationPayload extends OutputOptions {
  sourcePaths: string[];
  sourceLanguage: PapagoLanguageCode;
  targetLanguage: PapagoLanguageCode;
}

export interface TranslationProgressEvent {
  type: 'job-started' | 'job-succeeded' | 'job-failed' | 'group-translated' | 'log';
  sourcePath?: string;
  outputPath?: string;
  message: string;
  completedJobs?: number;
  totalJobs?: number;
  currentGroup?: number;
  totalGroups?: number;
}

export interface TranslationResult {
  jobs: FileJob[];
  completedCount: number;
  failedCount: number;
}
