import { app, BrowserWindow, dialog, ipcMain, Menu } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TranslationCoordinator } from '../src/main/translation-coordinator.js';
import type {
  OutputOptions,
  StartTranslationPayload,
  TranslationProgressEvent,
  TranslationResult,
} from '../src/shared/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow: BrowserWindow | null = null;

function sendProgress(event: TranslationProgressEvent) {
  mainWindow?.webContents.send('translation:progress', event);
}

async function createWindow() {
  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  const iconPath = devServerUrl
    ? path.join(app.getAppPath(), 'public', 'app-icon.png')
    : path.join(__dirname, '..', '..', 'dist', 'app-icon.png');

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 1200,
    minHeight: 780,
    title: 'PapagoSrt',
    icon: iconPath,
    webPreferences: {
      preload: path.join(app.getAppPath(), 'electron', 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.webContents.on('console-message', (_event, _level, message) => {
    console.log(`[renderer] ${message}`);
  });

  if (devServerUrl) {
    await mainWindow.loadURL(devServerUrl);
  } else {
    await mainWindow.loadFile(path.join(__dirname, '..', '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);

  const coordinator = new TranslationCoordinator({
    onProgress: sendProgress,
  });

  ipcMain.handle('dialog:select-files', async () => {
    const result = await dialog.showOpenDialog({
      title: 'Select SRT files',
      filters: [{ name: 'SRT files', extensions: ['srt'] }],
      properties: ['openFile', 'multiSelections'],
    });

    return result.canceled ? [] : result.filePaths;
  });

  ipcMain.handle('dialog:select-output-folder', async () => {
    const result = await dialog.showOpenDialog({
      title: 'Select output folder',
      properties: ['openDirectory', 'createDirectory'],
    });

    return result.canceled ? null : result.filePaths[0] ?? null;
  });

  ipcMain.handle('translation:start', async (_event, payload: StartTranslationPayload): Promise<TranslationResult> => {
    return coordinator.run(payload);
  });

  ipcMain.handle('paths:get-default-output', async (): Promise<OutputOptions> => {
    return {
      outputFolder: app.getPath('documents'),
      saveToSourceFolder: false,
    };
  });

  await createWindow();

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
