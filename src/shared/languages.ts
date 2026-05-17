export type PapagoLanguageCode =
  | 'auto'
  | 'ko'
  | 'en'
  | 'ja'
  | 'zh-CN'
  | 'zh-TW'
  | 'es'
  | 'fr'
  | 'de'
  | 'ru'
  | 'pt'
  | 'it'
  | 'vi'
  | 'th'
  | 'id'
  | 'hi'
  | 'ar';

export interface PapagoLanguageOption {
  label: string;
  value: PapagoLanguageCode;
}

export const sourceLanguageOptions: PapagoLanguageOption[] = [
  { label: '언어감지', value: 'auto' },
  { label: '한국어', value: 'ko' },
  { label: '영어', value: 'en' },
  { label: '일본어', value: 'ja' },
  { label: '중국어(간체)', value: 'zh-CN' },
  { label: '중국어(번체)', value: 'zh-TW' },
  { label: '스페인어', value: 'es' },
  { label: '프랑스어', value: 'fr' },
  { label: '독일어', value: 'de' },
  { label: '러시아어', value: 'ru' },
  { label: '포르투갈어', value: 'pt' },
  { label: '이탈리아어', value: 'it' },
  { label: '베트남어', value: 'vi' },
  { label: '태국어', value: 'th' },
  { label: '인도네시아어', value: 'id' },
  { label: '힌디어', value: 'hi' },
  { label: '아랍어', value: 'ar' },
];

export const targetLanguageOptions: PapagoLanguageOption[] = [
  { label: '한국어', value: 'ko' },
  { label: '영어', value: 'en' },
  { label: '일본어', value: 'ja' },
  { label: '중국어(간체)', value: 'zh-CN' },
  { label: '중국어(번체)', value: 'zh-TW' },
  { label: '스페인어', value: 'es' },
  { label: '프랑스어', value: 'fr' },
  { label: '독일어', value: 'de' },
  { label: '러시아어', value: 'ru' },
  { label: '포르투갈어', value: 'pt' },
  { label: '이탈리아어', value: 'it' },
  { label: '베트남어', value: 'vi' },
  { label: '태국어', value: 'th' },
  { label: '인도네시아어', value: 'id' },
  { label: '힌디어', value: 'hi' },
  { label: '아랍어', value: 'ar' },
];

export const defaultSourceLanguage: PapagoLanguageCode = 'auto';
export const defaultTargetLanguage: PapagoLanguageCode = 'ko';

export function buildPapagoUrl(sourceLanguage: PapagoLanguageCode, targetLanguage: PapagoLanguageCode) {
  const params = new URLSearchParams({ sk: sourceLanguage, tk: targetLanguage });
  return `https://papago.naver.com/?${params.toString()}`;
}

export function getTargetLanguageFileSuffix(targetLanguage: PapagoLanguageCode) {
  return `.${targetLanguage}`;
}
