import fs from 'node:fs/promises';
import path from 'node:path';
import type { IndexedSubtitleItem } from '../core/grouping.js';
import { groupSubtitleItemsByByteLimit, indexSubtitleItems } from '../core/grouping.js';
import { PapagoClient } from '../core/papago-client.js';
import { parseSrt, serializeSrt } from '../core/srt.js';
import { ensureBrowserInstalled } from './ensure-browser.js';
import { getTargetLanguageFileSuffix } from '../shared/languages.js';
import type { FileJob, StartTranslationPayload, TranslationProgressEvent, TranslationResult } from '../shared/types.js';

interface TranslationCoordinatorOptions {
  onProgress: (event: TranslationProgressEvent) => void;
}

function addSuffixToFileName(filePath: string, suffix: string) {
  const directory = path.dirname(filePath);
  const extension = path.extname(filePath);
  const name = path.basename(filePath, extension);
  return path.join(directory, `${name}${suffix}${extension}`);
}

export class TranslationCoordinator {
  private readonly onProgress;

  constructor(options: TranslationCoordinatorOptions) {
    this.onProgress = options.onProgress;
  }

  private async translateMissingItems(
    client: PapagoClient,
    missingItems: IndexedSubtitleItem[],
  ): Promise<Array<{ source: string; translated: string[] }>> {
    if (missingItems.length === 0) {
      return [];
    }

    try {
      const payload = serializeSrt(missingItems.map(({ item }) => item));
      const translatedPayload = await client.translate(payload);
      const translatedItems = parseSrt(translatedPayload);

      if (translatedItems.length !== missingItems.length) {
        throw new Error(`Subtitle block mismatch. Expected ${missingItems.length}, received ${translatedItems.length}.`);
      }

      return missingItems.map((indexedItem, index) => ({
        source: indexedItem.sourceText,
        translated: translatedItems[index].lines,
      }));
    } catch (error) {
      if (missingItems.length === 1) {
        const [indexedItem] = missingItems;
        const translated = (await client.translate(indexedItem.item.lines.join('\n'))).trim();

        if (!translated) {
          throw error;
        }

        return [{
          source: indexedItem.sourceText,
          translated: translated.split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
        }];
      }

      const middleIndex = Math.ceil(missingItems.length / 2);
      const leftResults = await this.translateMissingItems(client, missingItems.slice(0, middleIndex));
      const rightResults = await this.translateMissingItems(client, missingItems.slice(middleIndex));
      return [...leftResults, ...rightResults];
    }
  }

  async run(payload: StartTranslationPayload): Promise<TranslationResult> {
    const jobs: FileJob[] = [];

    await ensureBrowserInstalled((line) => this.onProgress({ type: 'log', message: line }));

    const client = new PapagoClient(payload.sourceLanguage, payload.targetLanguage);
    await client.initialize();

    let completedCount = 0;
    let failedCount = 0;

    try {
      for (const sourcePath of payload.sourcePaths) {
        const outputPath = payload.saveToSourceFolder
          ? addSuffixToFileName(sourcePath, getTargetLanguageFileSuffix(payload.targetLanguage))
          : path.join(payload.outputFolder, path.basename(sourcePath));

        this.onProgress({ type: 'job-started', sourcePath, outputPath, message: `Translating ${path.basename(sourcePath)}` });

        try {
          const content = await fs.readFile(sourcePath, 'utf8');
          const items = parseSrt(content);
          const groups = groupSubtitleItemsByByteLimit(indexSubtitleItems(items));

          for (const group of groups) {
            const translatedItems = await this.translateMissingItems(client, group.items);

            for (const [index, indexedItem] of group.items.entries()) {
              items[indexedItem.itemIndex].lines = translatedItems[index].translated;
            }

            this.onProgress({
              type: 'group-translated',
              sourcePath,
              outputPath,
              currentGroup: group.index + 1,
              totalGroups: groups.length,
              message: `Translated group ${group.index + 1}/${groups.length}`,
            });
          }

          await fs.mkdir(path.dirname(outputPath), { recursive: true });
          await fs.writeFile(outputPath, serializeSrt(items), 'utf8');

          jobs.push({ id: sourcePath, sourcePath, outputPath, status: 'success', progress: 100 });
          completedCount += 1;
          this.onProgress({
            type: 'job-succeeded',
            sourcePath,
            outputPath,
            completedJobs: completedCount,
            totalJobs: payload.sourcePaths.length,
            message: `Saved translated file to ${outputPath}`,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Unknown translation error';
          jobs.push({ id: sourcePath, sourcePath, outputPath, status: 'failure', progress: 0, error: message });
          failedCount += 1;
          this.onProgress({
            type: 'job-failed',
            sourcePath,
            outputPath,
            completedJobs: completedCount,
            totalJobs: payload.sourcePaths.length,
            message,
          });
        }
      }
    } finally {
      await client.dispose();
    }

    return {
      jobs,
      completedCount,
      failedCount,
    };
  }
}
