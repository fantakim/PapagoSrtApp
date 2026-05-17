import { X } from 'lucide-react';
import {
  sourceLanguageOptions,
  targetLanguageOptions,
  type PapagoLanguageCode,
} from '@/shared/languages';
import { Button } from '../components/ui/button';

interface SettingsModalProps {
  isOpen: boolean;
  sourceLanguage: PapagoLanguageCode;
  targetLanguage: PapagoLanguageCode;
  onSourceLanguageChange: (value: PapagoLanguageCode) => void;
  onTargetLanguageChange: (value: PapagoLanguageCode) => void;
  onClose: () => void;
}

export function SettingsModal({
  isOpen,
  sourceLanguage,
  targetLanguage,
  onSourceLanguageChange,
  onTargetLanguageChange,
  onClose,
}: SettingsModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 px-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">설정</h2>
            <p className="mt-1 text-sm text-slate-500">번역에 사용할 원문 언어와 번역 언어를 선택합니다.</p>
          </div>
          <Button variant="outline" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">원문 언어</span>
            <select
              className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-slate-400"
              value={sourceLanguage}
              onChange={(event) => onSourceLanguageChange(event.target.value as PapagoLanguageCode)}
            >
              {sourceLanguageOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">번역 언어</span>
            <select
              className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-slate-400"
              value={targetLanguage}
              onChange={(event) => onTargetLanguageChange(event.target.value as PapagoLanguageCode)}
            >
              {targetLanguageOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={onClose}>확인</Button>
        </div>
      </div>
    </div>
  );
}
