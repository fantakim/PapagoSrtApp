import { chromium, type Browser, type Page } from 'playwright';
import { buildPapagoUrl, type PapagoLanguageCode } from '../shared/languages.js';

export class PapagoClient {
  private browser: Browser | null = null;
  private page: Page | null = null;

  constructor(
    private readonly sourceLanguage: PapagoLanguageCode,
    private readonly targetLanguage: PapagoLanguageCode,
  ) {}

  async initialize() {
    this.browser = await chromium.launch({ headless: true });
    const context = await this.browser.newContext({ viewport: { width: 1440, height: 1000 } });
    this.page = await context.newPage();
    await this.page.goto(buildPapagoUrl(this.sourceLanguage, this.targetLanguage), { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector('[data-testid="source-editor"]', { timeout: 15000 });
    await this.page.waitForSelector('[data-testid="target-editor"]', { timeout: 15000 });
  }

  async translate(content: string) {
    if (!this.page) {
      throw new Error('Papago client is not initialized.');
    }

    await this.page.locator('[data-testid="source-editor"]').fill(content);

    return this.waitForStableTranslation();
  }

  private async getTargetText() {
    if (!this.page) {
      throw new Error('Papago client is not initialized.');
    }

    return this.page.locator('[data-testid="target-editor"]').evaluate((el) =>
      Array.from(el.querySelectorAll('p')).map((p) => p.textContent ?? '').join('\n'),
    );
  }

  private async waitForStableTranslation() {
    if (!this.page) {
      throw new Error('Papago client is not initialized.');
    }

    const maxWaitMs = 15000;
    const pollIntervalMs = 500;
    const stableWaitMs = 1000;
    const startTime = Date.now();
    let lastText = '';
    let lastChangedAt = Date.now();

    while (Date.now() - startTime < maxWaitMs) {
      const currentText = (await this.getTargetText()).trim();

      if (currentText !== lastText) {
        lastText = currentText;
        lastChangedAt = Date.now();
      } else if (currentText && Date.now() - lastChangedAt >= stableWaitMs) {
        return currentText;
      }

      await this.page.waitForTimeout(pollIntervalMs);
    }

    if (!lastText) {
      throw new Error('Papago translation timed out.');
    }

    return lastText;
  }

  async dispose() {
    await this.browser?.close();
    this.browser = null;
    this.page = null;
  }
}
