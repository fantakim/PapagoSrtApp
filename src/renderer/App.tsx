import { useEffect, useState } from 'react';
import { Play, Plus, Settings, Trash2 } from 'lucide-react';
import { useAppStore } from './store';
import { Button } from './components/ui/button';
import { CardDescription } from './components/ui/card';
import { JobsTable } from './components/jobs-table';
import { SettingsModal } from './components/settings-modal';
import { useLanguageSettings } from './hooks/use-language-settings';

function getDesktopApi() {
  return window.api;
}

function getAppIconSrc() {
  return new URL('./favicon.svg', window.location.href).toString();
}

export function App() {
  const desktopApi = getDesktopApi();
  const appIconSrc = getAppIconSrc();
  const [isDragOver, setIsDragOver] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { sourceLanguage, targetLanguage, setSourceLanguage, setTargetLanguage } = useLanguageSettings();
  const {
    jobs,
    isRunning,
    addFiles,
    removeJob,
    clearJobs,
    setRunning,
    applyProgress,
    resetCounts,
    failRunningJobs,
  } = useAppStore();

  useEffect(() => {
    if (!desktopApi) {
      return;
    }

    const unsubscribe = desktopApi.onProgress((event) => {
      applyProgress(event);
    });

    return unsubscribe;
  }, [applyProgress, desktopApi]);

  const handleAddFiles = async () => {
    if (!desktopApi) {
      return;
    }

    const selectedFiles = await desktopApi.selectFiles();
    if (selectedFiles.length > 0) {
      addFiles(selectedFiles, '', true);
    }
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);

    if (!desktopApi) {
      return;
    }

    const droppedPaths = desktopApi
      .getDroppedFilePaths(Array.from(event.dataTransfer.files))
      .filter((path, index, array) => array.indexOf(path) === index && path.toLowerCase().endsWith('.srt'));

    if (droppedPaths.length > 0) {
      addFiles(droppedPaths, '', true);
    }
  };

  const handleStart = async () => {
    if (isRunning || jobs.length === 0) {
      return;
    }

    resetCounts();
    setRunning(true);

    if (!desktopApi) {
      setRunning(false);
      return;
    }

    try {
      await desktopApi.startTranslation({
        sourcePaths: jobs.map((job) => job.sourcePath),
        outputFolder: '',
        saveToSourceFolder: true,
        sourceLanguage,
        targetLanguage,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '알 수 없는 오류로 번역이 중단되었습니다.';
      failRunningJobs(message);
    } finally {
      setRunning(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col bg-background text-slate-800">
      <section className="flex min-h-screen flex-col px-8 py-6">
        <div className="flex flex-col gap-3 border-b border-slate-300 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-base font-semibold text-slate-800">
              <img src={appIconSrc} alt="PapagoSrt" className="h-5 w-5" />
              <span>PapagoSrt</span>
            </h1>
            {!desktopApi ? <CardDescription className="mt-1 text-red-600">Electron 연결이 없어 데스크톱 기능을 사용할 수 없습니다.</CardDescription> : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="gap-2" onClick={handleAddFiles} disabled={!desktopApi || isRunning}>
              <Plus className="h-4 w-4" />
              파일 추가
            </Button>
            <Button variant="outline" size="sm" className="gap-2" onClick={clearJobs} disabled={!desktopApi || isRunning || jobs.length === 0}>
              <Trash2 className="h-4 w-4" />
              전체 제거
            </Button>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => setIsSettingsOpen(true)} disabled={!desktopApi || isRunning}>
              <Settings className="h-4 w-4" />
              설정
            </Button>
            <Button size="sm" className="gap-2" onClick={handleStart} disabled={!desktopApi || isRunning || jobs.length === 0}>
              <Play className="h-4 w-4" />
              {isRunning ? '번역 중...' : '번역 시작'}
            </Button>
          </div>
        </div>
        <div
          className={`min-h-0 flex-1 pt-4 ${isDragOver ? 'rounded-md bg-slate-100/70' : ''}`}
          onDragEnter={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setIsDragOver(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = 'copy';
            event.stopPropagation();
            setIsDragOver(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setIsDragOver(false);
            }
          }}
          onDrop={handleDrop}
        >
          <JobsTable jobs={jobs} isRunning={isRunning} canInteract={Boolean(desktopApi)} onRemoveJob={removeJob} />
        </div>
      </section>
      <SettingsModal
        isOpen={isSettingsOpen}
        sourceLanguage={sourceLanguage}
        targetLanguage={targetLanguage}
        onSourceLanguageChange={setSourceLanguage}
        onTargetLanguageChange={setTargetLanguage}
        onClose={() => setIsSettingsOpen(false)}
      />
    </main>
  );
}
