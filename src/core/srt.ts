export interface SubtitleItem {
  sequence: number;
  start: string;
  end: string;
  lines: string[];
}

const TIMECODE_SEPARATOR = ' --> ';

export function parseSrt(content: string): SubtitleItem[] {
  const normalized = content.replace(/^\uFEFF/, '').replace(/\r\n?|\n/g, '\n');
  const blocks = normalized.split(/\n\s*\n/).filter(Boolean);

  return blocks.map((block) => {
    const lines = block.split('\n');
    const sequence = Number.parseInt(lines[0] ?? '', 10);
    const [start, end] = (lines[1] ?? '').split(TIMECODE_SEPARATOR);

    if (!Number.isFinite(sequence) || !start || !end) {
      throw new Error(`Invalid SRT block: ${block}`);
    }

    return {
      sequence,
      start,
      end,
      lines: lines.slice(2),
    };
  });
}

export function serializeSrt(items: SubtitleItem[]): string {
  return items
    .map((item) => [item.sequence.toString(), `${item.start}${TIMECODE_SEPARATOR}${item.end}`, ...item.lines].join('\r\n'))
    .join('\r\n\r\n');
}
