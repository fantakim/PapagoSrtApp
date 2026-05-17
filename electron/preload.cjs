const { contextBridge, ipcRenderer, webUtils } = require('electron');

const api = {
  selectFiles: () => ipcRenderer.invoke('dialog:select-files'),
  selectOutputFolder: () => ipcRenderer.invoke('dialog:select-output-folder'),
  getDefaultOutput: () => ipcRenderer.invoke('paths:get-default-output'),
  startTranslation: (payload) => ipcRenderer.invoke('translation:start', payload),
  getDroppedFilePaths: (files) => Array.from(files)
    .map((file) => webUtils.getPathForFile(file))
    .filter((filePath) => typeof filePath === 'string' && filePath.length > 0),
  onProgress: (listener) => {
    const wrappedListener = (_event, payload) => {
      listener(payload);
    };

    ipcRenderer.on('translation:progress', wrappedListener);
    return () => ipcRenderer.removeListener('translation:progress', wrappedListener);
  },
};

contextBridge.exposeInMainWorld('api', api);
