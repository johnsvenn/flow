import { contextBridge, ipcRenderer } from 'electron';

const api = {
    file: {
        ensureDir: () => ipcRenderer.invoke('file:ensure-dir'),
        getNotesDir: () => ipcRenderer.invoke('file:get-notes-dir'),
        listFiles: () => ipcRenderer.invoke('file:list-files'),
        new: (filename) => ipcRenderer.invoke('file:new', filename),
        open: (filePath) => ipcRenderer.invoke('file:open', filePath),
        save: (filePath, data) => ipcRenderer.invoke('file:save', filePath, data),
        saveAs: (data) => ipcRenderer.invoke('file:save-as', data)
    },

    dialog: {
        openFile: (options) => ipcRenderer.invoke('dialog:open-file', options),
        showMessageBox: (options) => ipcRenderer.invoke('dialog:show-message-box', options)
    },

    app: {
        getVersion: () => ipcRenderer.invoke('app:get-version')
    }
};

contextBridge.exposeInMainWorld('api', api);
