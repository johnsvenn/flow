import { join } from 'path';
import { BrowserWindow, app, dialog, ipcMain, Menu, MenuItem } from 'electron';
import {
    createEmptyFile,
    ensureDirectory,
    listFiles,
    parseFile,
    serializeFile,
    writeFile
} from './services/fileService.js';

/**
 * Path to the directory where notes are stored.
 *
 * @type {string}
 */
const NOTES_DIR = join(app.getPath('documents'), 'Flow');

/**
 * The main application window.
 *
 * @type {BrowserWindow | null}
 */
let mainWindow = null;

/**
 * Creates the main application window.
 *
 * @returns {void}
 */
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1100,
        height: 700,
        minWidth: 800,
        minHeight: 500,
        title: 'Flow',
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            sandbox: false
        }
    });

    // Load the renderer
    if (process.env['ELECTRON_RENDERER_URL']) {
        mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL']);
    } else {
        mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
    }

    mainWindow.webContents.on('context-menu', (event, params) => {
        const menu = new Menu();

        // Add each spelling suggestion
        for (const suggestion of params.dictionarySuggestions) {
            menu.append(
                new MenuItem({
                    label: suggestion,
                    click: () => mainWindow.webContents.replaceMisspelling(suggestion)
                })
            );
        }

        // Allow users to add the misspelled word to the dictionary
        if (params.misspelledWord) {
            if (menu.items.length > 0) {
                menu.append(new MenuItem({ type: 'separator' }));
            }
            menu.append(
                new MenuItem({
                    label: 'Add to Dictionary',
                    click: () => mainWindow.webContents.session.addWordToSpellCheckerDictionary(params.misspelledWord)
                })
            );
        }

        // Standard edit actions
        if (menu.items.length > 0) {
            menu.append(new MenuItem({ type: 'separator' }));
        }

        menu.append(new MenuItem({ label: 'Cut', role: 'cut', enabled: params.editFlags.canCut }));
        menu.append(new MenuItem({ label: 'Copy', role: 'copy', enabled: params.editFlags.canCopy }));
        menu.append(new MenuItem({ label: 'Paste', role: 'paste', enabled: params.editFlags.canPaste }));

        menu.popup();
    });
}

// --- IPC Handlers ---

/**
 * Registers all IPC handlers for file operations and UI dialogs.
 *
 * @returns {void}
 */
function registerIpcHandlers() {
    ipcMain.handle('file:ensure-dir', () => {
        ensureDirectory(NOTES_DIR);
        return NOTES_DIR;
    });

    ipcMain.handle('file:get-notes-dir', () => {
        return NOTES_DIR;
    });

    ipcMain.handle('file:list-files', () => {
        ensureDirectory(NOTES_DIR);
        return listFiles(NOTES_DIR);
    });

    ipcMain.handle('file:new', (_event, filename) => {
        ensureDirectory(NOTES_DIR);
        const safeName = filename.replace(/[^a-zA-Z0-9-_ ]/g, '').trim() || 'untitled';
        let filePath = join(NOTES_DIR, `${safeName}.md`);

        // If the file already exists, append a number
        let counter = 2;
        while (require('fs').existsSync(filePath)) {
            filePath = join(NOTES_DIR, `${safeName}-${counter}.md`);
            counter++;
        }

        createEmptyFile(filePath);
        return filePath;
    });

    ipcMain.handle('file:open', (_event, filePath) => {
        const data = parseFile(filePath);
        return { path: filePath, ...data };
    });

    ipcMain.handle('file:save', (_event, filePath, data) => {
        const content = serializeFile(data);
        writeFile(filePath, content);
        return true;
    });

    ipcMain.handle('file:save-as', async (_event, data) => {
        const result = await dialog.showSaveDialog(mainWindow, {
            title: 'Save Notes As',
            defaultPath: join(NOTES_DIR, `${data.title || 'untitled'}.md`),
            filters: [{ name: 'Markdown', extensions: ['md'] }]
        });

        if (result.canceled || !result.filePath) return null;

        const content = serializeFile(data);
        writeFile(result.filePath, content);
        return result.filePath;
    });

    ipcMain.handle('dialog:show-message-box', async (_event, options) => {
        return await dialog.showMessageBox(mainWindow, options);
    });
}

// --- App Lifecycle ---

app.whenReady().then(() => {
    registerIpcHandlers();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
