import type {
  OutputOptions,
  StartTranslationPayload,
  TranslationProgressEvent,
  TranslationResult,
} from '@/shared/types';

interface DesktopApi {
  selectFiles: () => Promise<string[]>;
  selectOutputFolder: () => Promise<string | null>;
  getDefaultOutput: () => Promise<OutputOptions>;
  startTranslation: (payload: StartTranslationPayload) => Promise<TranslationResult>;
  getDroppedFilePaths: (files: File[]) => string[];
  onProgress: (listener: (event: TranslationProgressEvent) => void) => () => void;
}

declare global {
  interface Window {
    api?: DesktopApi;
  }
}

export {};
