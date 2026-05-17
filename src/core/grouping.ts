import type { SubtitleItem } from './srt.js';

export const DEFAULT_MAX_BYTES = 3000;
export const DEFAULT_MAX_GROUP_ITEMS = 96;

export interface IndexedSubtitleItem {
  itemIndex: number;
  item: SubtitleItem;
  sourceText: string;
}

export interface TranslationGroup {
  index: number;
  items: IndexedSubtitleItem[];
}

function subtitleTextByteCount(item: SubtitleItem) {
  return Buffer.byteLength(`${item.lines.join('\n')}\n`, 'utf8');
}

export function indexSubtitleItems(items: SubtitleItem[]): IndexedSubtitleItem[] {
  return items.map((item, itemIndex) => ({
    itemIndex,
    item,
    sourceText: item.lines.join('\n'),
  }));
}

export function groupSubtitleItemsByByteLimit(
  items: IndexedSubtitleItem[],
  maxBytes = DEFAULT_MAX_BYTES,
  maxGroupItems = DEFAULT_MAX_GROUP_ITEMS,
): TranslationGroup[] {
  const groups: TranslationGroup[] = [];
  let currentItems: IndexedSubtitleItem[] = [];
  let currentBytes = 0;

  for (const item of items) {
    const itemBytes = subtitleTextByteCount(item.item);
    if (currentItems.length > 0 && (currentBytes + itemBytes > maxBytes || currentItems.length >= maxGroupItems)) {
      groups.push({ index: groups.length, items: currentItems });
      currentItems = [];
      currentBytes = 0;
    }

    currentItems.push(item);
    currentBytes += itemBytes;
  }

  if (currentItems.length > 0) {
    groups.push({ index: groups.length, items: currentItems });
  }

  return groups;
}
