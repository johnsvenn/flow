import { contextBridge, ipcRenderer } from 'electron';

/**
 * The API exposed to the renderer process via contextBridge.
 * Provides access to Electron's IPC features for file handling, dialogs, and app info.
 *
 * @type {Object}
 */
const api = {
    /**
     * File operation handlers.
     */
    file: {
        /** @returns {Promise<string>} The path to the notes directory. */
        ensureDir: () => ipcRenderer.invoke('file:ensure-dir'),
        /** @returns {Promise<string>} The path to the notes directory. */
        getNotesDir: () => ipcRenderer.invoke('file:get-notes-dir'),
        /** @returns {Promise<Array<{name: string, path: string}>>} List of markdown files. */
        listFiles: () => ipcRenderer.invoke('file:list-files'),
        /** @param {string} filename - The name of the new file. @returns {Promise<string>} The path to the created file. */
        new: (filename) => ipcRenderer.invoke('file:new', filename),
        /** @param {string} filePath - The path to the file to open. @returns {Promise<Object>} The parsed file data. */
        open: (filePath) => ipcRenderer.invoke('file:open', filePath),
        /** @param {string} filePath - The path to save to. @param {Object} data - The data to save. @returns {Promise<boolean>} Success status. */
        save: (filePath, data) => ipcRenderer.invoke('file:save', filePath, data),
        /** @param {Object} data - The data to save. @returns {Promise<string|null>} The path where the file was saved, or null if cancelled. */
        saveAs: (data) => ipcRenderer.invoke('file:save-as', data)
    },

    /**
     * Native dialog handlers.
     */
    dialog: {
        /** @param {Object} options - The open dialog options. @returns {Promise<Object>} The dialog result. */
        openFile: (options) => ipcRenderer.invoke('dialog:open-file', options),
        /** @param {Object} options - The message box options. @returns {Promise<Object>} The dialog result. */
        showMessageBox: (options) => ipcRenderer.invoke('dialog:show-message-box', options)
    },

    /**
     * Application information handlers.
     */
    app: {
        /** @returns {Promise<string>} The version of the application. */
        getVersion: () => ipcRenderer.invoke('app:get-version')
    }
};

contextBridge.exposeInMainWorld('api', api);
