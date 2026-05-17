import { useEffect, useState } from 'react';
import {
  defaultSourceLanguage,
  defaultTargetLanguage,
  sourceLanguageOptions,
  targetLanguageOptions,
  type PapagoLanguageCode,
} from '@/shared/languages';

const SOURCE_LANGUAGE_STORAGE_KEY = 'papago-srt:source-language';
const TARGET_LANGUAGE_STORAGE_KEY = 'papago-srt:target-language';

function isValidSourceLanguage(value: string): value is PapagoLanguageCode {
  return sourceLanguageOptions.some((option) => option.value === value);
}

function isValidTargetLanguage(value: string): value is PapagoLanguageCode {
  return targetLanguageOptions.some((option) => option.value === value);
}

export function useLanguageSettings() {
  const [sourceLanguage, setSourceLanguage] = useState(defaultSourceLanguage);
  const [targetLanguage, setTargetLanguage] = useState(defaultTargetLanguage);

  useEffect(() => {
    const savedSourceLanguage = window.localStorage.getItem(SOURCE_LANGUAGE_STORAGE_KEY);
    const savedTargetLanguage = window.localStorage.getItem(TARGET_LANGUAGE_STORAGE_KEY);

    if (savedSourceLanguage && isValidSourceLanguage(savedSourceLanguage)) {
      setSourceLanguage(savedSourceLanguage);
    }

    if (savedTargetLanguage && isValidTargetLanguage(savedTargetLanguage)) {
      setTargetLanguage(savedTargetLanguage);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(SOURCE_LANGUAGE_STORAGE_KEY, sourceLanguage);
  }, [sourceLanguage]);

  useEffect(() => {
    window.localStorage.setItem(TARGET_LANGUAGE_STORAGE_KEY, targetLanguage);
  }, [targetLanguage]);

  return {
    sourceLanguage,
    targetLanguage,
    setSourceLanguage,
    setTargetLanguage,
  };
}
