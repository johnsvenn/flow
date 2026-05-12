<template>
    <div class="app-container">
        <!-- Toolbar -->
        <header class="toolbar">
            <div class="toolbar-actions">
                <BaseButton id="btn-new" @click="handleNew">+ New</BaseButton>
                <BaseButton id="btn-save-as" :disabled="!filePath" @click="handleSaveAs">Save As</BaseButton>
            </div>

            <select id="file-selector"
                    class="file-selector"
                    :value="filePath || ''"
                    @change="handleFileSelect">
                <option value="" disabled>Select a file…</option>
                <option v-for="file in fileList"
                        :key="file.path"
                        :value="file.path">
                    {{ file.name }}
                </option>
            </select>

            <span class="toolbar-spacer" />
            <span class="help-button"
                  @click="helpModal">?</span>
        </header>

        <!-- Main Content -->
        <div v-if="filePath" class="main-content">
            <!-- Left Panel: Metadata + Notes -->
            <aside class="left-panel">
                <div class="field-group">
                    <label class="field-label" for="field-title">Title</label>
                    <input id="field-title"
                           v-model="title"
                           type="text"
                           placeholder="Observation title…" />
                </div>

                <div class="field-group">
                    <label class="field-label" for="field-description">Description</label>
                    <input id="field-description"
                           v-model="description"
                           type="text"
                           placeholder="Brief description…" />
                </div>

                <div class="field-group">
                    <div class="notes-header">
                        <h2>Shortcuts</h2>
                        <span class="notes-hint">Ctrl + number / letter</span>
                    </div>

                    <div class="notes-columns">
                        <!-- Column 1: indices 0–9, keys 1–9 then 0 -->
                        <div class="notes-list">
                            <div v-for="index in Array.from({length: 10}, (_, i) => i)"
                                 :key="index"
                                 class="note-row">
                                <span class="note-number">{{ displayKey(index) }}</span>
                                <input :id="`note-input-${index}`"
                                       type="text"
                                       class="note-input"
                                       :value="notes[index]"
                                       :placeholder="`Note ${displayKey(index)}…`"
                                       @input="updateNote(index, $event.target.value)" />
                                <button :id="`note-delete-${index}`"
                                        class="note-delete"
                                        title="Clear note"
                                        :aria-label="`Clear note ${displayKey(index)}`"
                                        @click="clearNote(index)">×</button>
                            </div>
                        </div>

                        <!-- Column 2: indices 10–19, keys q–p -->
                        <div class="notes-list">
                            <div v-for="index in Array.from({length: 10}, (_, i) => i + 10)"
                                 :key="index"
                                 class="note-row">
                                <span class="note-number">{{ displayKey(index) }}</span>
                                <input :id="`note-input-${index}`"
                                       type="text"
                                       class="note-input"
                                       :value="notes[index]"
                                       :placeholder="`Note ${displayKey(index)}…`"
                                       @input="updateNote(index, $event.target.value)" />
                                <button :id="`note-delete-${index}`"
                                        class="note-delete"
                                        title="Clear note"
                                        :aria-label="`Clear note ${displayKey(index)}`"
                                        @click="clearNote(index)">×</button>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            <!-- Right Panel: Observations Textarea -->
            <main class="right-panel">
                <div class="right-panel-header">
                    <h2>Text / Notes / Observations</h2>
                </div>
                <textarea id="body-textarea"
                          ref="textareaRef"
                          v-model="body"
                          class="body-textarea"
                          placeholder="Type observations here or use Ctrl+number shortcuts…"
                          @keydown="handleKeydown"></textarea>
            </main>
        </div>

        <!-- Empty State -->
        <div v-else class="empty-state">
            <div class="empty-state-content">
                <h2>Welcome to Flow</h2>
                <p>Please create a new file or select an existing one to begin.</p>
                <BaseButton :is-primary="true"
                            @click="handleNew">
                    Create New File
                </BaseButton>
            </div>
        </div>

        <!-- Status Bar -->
        <footer class="status-bar">
            <span :class="['status-indicator', saveStatus]" />
            <span class="status-text">{{ statusLabel }}</span>
            <span v-if="filePath" class="status-path">{{ filePath }}</span>
        </footer>

        <!-- Modals -->
        <PromptModal v-if="showNewFileModal"
                     title="New File"
                     message="Enter a name for the new file:"
                     @confirm="onNewFileConfirm"
                     @cancel="showNewFileModal = false" />

        <BaseModal v-if="showHelpModal"
                   title="Help / About"
                   @close="showHelpModal = false">
            <div class="help-modal-content">

                <section class="help-section">
                    <h3 class="help-section-title">About Flow</h3>
                    <p class="help-section-text">Flow is a minimal desktop app for fast, repetitive data entry — ideal for nature observations, field notes, or any structured logging workflow.</p>
                </section>

                <section class="help-section">
                    <h3 class="help-section-title">Keyboard Shortcuts</h3>
                    <p class="help-section-text">While the text area is focused, hold <kbd>Ctrl</kbd> (or <kbd>⌘</kbd> on macOS) and press a key to instantly append the matching shortcut note on a new line.</p>

                    <div class="help-shortcut-columns">
                        <table class="help-shortcut-table">
                            <thead>
                                <tr><th>Key</th><th>Slot</th></tr>
                            </thead>
                            <tbody>
                                <tr><td><kbd>1</kbd> – <kbd>9</kbd></td><td>Notes 1 – 9</td></tr>
                                <tr><td><kbd>0</kbd></td><td>Note 10</td></tr>
                            </tbody>
                        </table>
                        <table class="help-shortcut-table">
                            <thead>
                                <tr><th>Key</th><th>Slot</th></tr>
                            </thead>
                            <tbody>
                                <tr><td><kbd>Q</kbd> – <kbd>P</kbd></td><td>Notes 11 – 20</td></tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                <section class="help-section">
                    <h3 class="help-section-title">Working with Files</h3>
                    <ul class="help-list">
                        <li><strong>+ New</strong> — Creates a fresh JSON file to store your session data.</li>
                        <li><strong>Save As</strong> — Saves a copy of the current file to a new location.</li>
                        <li><strong>File selector</strong> — Switch between previously opened files.</li>
                        <li>All changes are <strong>auto-saved</strong> after 2 seconds of inactivity.</li>
                    </ul>
                </section>

                <section class="help-section">
                    <h3 class="help-section-title">Tips</h3>
                    <ul class="help-list">
                        <li>Fill in the <strong>Title</strong> and <strong>Description</strong> fields to give your session context.</li>
                        <li>Keep shortcut notes short — they are appended verbatim into the text area.</li>
                        <li>The status bar at the bottom shows whether your work has been saved.</li>
                    </ul>
                </section>

            </div>
        </BaseModal>
    </div>
</template>

<script setup>
import BaseButton from './components/BaseButton/BaseButton.vue';
import BaseModal from './components/BaseModal/BaseModal.vue';
import PromptModal from './components/BaseModal/PromptModal.vue';
import { computed, nextTick, onMounted, ref, toRaw, watch } from 'vue';

// ---- State ----

/** @type {import('vue').Ref<boolean>} Whether the 'New File' modal is visible. */
const showNewFileModal = ref(false);

/** @type {import('vue').Ref<boolean>} Whether the 'Help' modal is visible. */
const showHelpModal = ref(false);

/** @type {import('vue').Ref<string | null>} The path of the currently open file. */
const filePath = ref(null);

/** @type {import('vue').Ref<string>} The title of the current session. */
const title = ref('');

/** @type {import('vue').Ref<string>} The description of the current session. */
const description = ref('');

/** @type {import('vue').Ref<string[]>} The array of shortcut notes. */
const notes = ref(Array(20).fill(''));

/** @type {import('vue').Ref<string>} The main observations text body. */
const body = ref('');

/** @type {import('vue').Ref<'idle' | 'saving' | 'saved' | 'unsaved'>} Current save status. */
const saveStatus = ref('idle');

/** @type {import('vue').Ref<Array<{name: string, path: string}>>} List of available files. */
const fileList = ref([]);

/** @type {import('vue').Ref<string>} The path to the notes directory. */
const notesDir = ref('');

/** @type {import('vue').Ref<HTMLTextAreaElement | null>} Reference to the main textarea. */
const textareaRef = ref(null);

// ---- Computed ----

/**
 * Returns the basename of the current file path.
 *
 * @type {import('vue').ComputedRef<string>}
 */
const currentFilename = computed(() => {
    if (!filePath.value) return 'No file selected';
    const parts = filePath.value.split('/');
    return parts[parts.length - 1];
});

/**
 * Returns a user-friendly label for the current save status.
 *
 * @type {import('vue').ComputedRef<string>}
 */
const statusLabel = computed(() => {
    switch (saveStatus.value) {
        case 'saved': return 'Saved';
        case 'saving': return 'Saving…';
        case 'unsaved': return 'Unsaved changes';
        default: return 'Ready';
    }
});

// ---- Display Helpers ----

/**
 * Keys used for the second row of shortcuts.
 *
 * @type {string[]}
 */
const QROW_KEYS = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];

/**
 * Returns the key label to display for a given note index.
 *
 * @param {number} index - The index of the note.
 * @returns {string} The key label (1-9, 0, or q-p).
 */
function displayKey(index) {
    if (index < 9) return String(index + 1);   // 1–9
    if (index === 9) return '0';               // 0
    return QROW_KEYS[index - 10];             // q–p
}

// ---- Note Management ----

/**
 * Updates a specific note in the shortcuts list.
 *
 * @param {number} index - The index of the note to update.
 * @param {string} value - The new value for the note.
 * @returns {void}
 */
function updateNote(index, value) {
    const updated = [...notes.value];
    updated[index] = value;
    notes.value = updated;
}

/**
 * Clears a specific note in the shortcuts list.
 *
 * @param {number} index - The index of the note to clear.
 * @returns {void}
 */
function clearNote(index) {
    const updated = [...notes.value];
    updated[index] = '';
    notes.value = updated;
}

// ---- Keyboard Shortcuts ----

/**
 * Handles keydown events on the textarea to trigger shortcuts.
 * Appends the shortcut note to the body if Ctrl/Cmd + shortcut key is pressed.
 *
 * @param {KeyboardEvent} event - The keyboard event.
 * @returns {void}
 */
function handleKeydown(event) {
    const isMod = event.ctrlKey || event.metaKey;
    if (!isMod) return;

    const key = event.key;
    let noteIndex = -1;

    if (key >= '1' && key <= '9') {
        noteIndex = parseInt(key) - 1;
    } else if (key === '0') {
        noteIndex = 9;
    } else {
        const qrowIndex = QROW_KEYS.indexOf(key.toLowerCase());
        if (qrowIndex !== -1) noteIndex = 10 + qrowIndex;
    }

    if (noteIndex === -1) return;

    const noteText = notes.value[noteIndex];
    if (!noteText) return;

    event.preventDefault();

    // Always append on a new line
    if (body.value.length > 0 && !body.value.endsWith('\n')) {
        body.value += '\n';
    }
    body.value += noteText + '\n';

    // Scroll textarea to bottom
    nextTick(() => {
        if (textareaRef.value) {
            textareaRef.value.scrollTop = textareaRef.value.scrollHeight;
        }
    });
}

// ---- File Operations ----

/**
 * Refreshes the list of files from the notes directory.
 *
 * @returns {Promise<void>}
 */
async function refreshFileList() {
    try {
        fileList.value = await window.api.file.listFiles();
    } catch {
        fileList.value = [];
    }
}

/**
 * Shows the modal to create a new file.
 *
 * @returns {void}
 */
function handleNew() {
    showNewFileModal.value = true;
}

/**
 * Shows the help/about modal.
 *
 * @returns {void}
 */
function helpModal() {
    showHelpModal.value = true;
}

/**
 * Callback for when a new file name is confirmed in the modal.
 *
 * @param {string} name - The name of the new file.
 * @returns {Promise<void>}
 */
async function onNewFileConfirm(name) {
    showNewFileModal.value = false;
    if (!name || !name.trim()) return;

    try {
        const newPath = await window.api.file.new(name.trim());
        await refreshFileList();
        await loadFile(newPath);
    } catch (err) {
        console.error('Failed to create file:', err);
    }
}

/**
 * Handles the selection of a file from the dropdown.
 *
 * @param {Event} event - The change event from the select element.
 * @returns {Promise<void>}
 */
async function handleFileSelect(event) {
    const selectedPath = event.target.value;
    if (!selectedPath) return;
    await loadFile(selectedPath);
}

/**
 * Handles the 'Save As' action.
 *
 * @returns {Promise<void>}
 */
async function handleSaveAs() {
    try {
        const newPath = await window.api.file.saveAs({
            title: title.value,
            description: description.value,
            notes: toRaw(notes.value),
            body: body.value
        });

        if (newPath) {
            filePath.value = newPath;
            saveStatus.value = 'saved';
            await refreshFileList();
        }
    } catch (err) {
        console.error('Failed to save as:', err);
    }
}

/**
 * Loads a file's content and populates the application state.
 *
 * @param {string} path - The path to the file to load.
 * @returns {Promise<void>}
 */
async function loadFile(path) {
    try {
        const data = await window.api.file.open(path);
        // Skip the next 2 watcher triggers (one for [title, description, body],
        // one for the deep notes watcher) to prevent auto-saving loaded data
        skipSaveCount = 2;
        filePath.value = data.path;
        title.value = data.title;
        description.value = data.description;
        notes.value = data.notes;
        body.value = data.body;
        saveStatus.value = 'saved';
    } catch (err) {
        console.error('Failed to open file:', err);
    }
}

// ---- Auto-Save (2s debounce) ----

/** @type {number | null} Timeout ID for the debounced save function. */
let saveTimeout = null;
/** @type {number} Number of watcher triggers to skip before saving. */
let skipSaveCount = 0;

/**
 * Debounced save function that triggers after 2 seconds of inactivity.
 * Skips saving if `skipSaveCount` is greater than 0.
 *
 * @returns {void}
 */
function debouncedSave() {
    if (!filePath.value) return;
    if (skipSaveCount > 0) {
        skipSaveCount--;
        return;
    }

    saveStatus.value = 'unsaved';

    if (saveTimeout) clearTimeout(saveTimeout);

    saveTimeout = setTimeout(async() => {
        try {
            saveStatus.value = 'saving';
            await window.api.file.save(filePath.value, {
                title: title.value,
                description: description.value,
                notes: toRaw(notes.value),
                body: body.value
            });
            saveStatus.value = 'saved';
        } catch (err) {
            console.error('Auto-save failed:', err);
            saveStatus.value = 'unsaved';
        }
    }, 2000);
}

watch([title, description, body], debouncedSave);
watch(notes, debouncedSave, { deep: true });

// ---- Init ----

onMounted(async() => {
    try {
        notesDir.value = await window.api.file.ensureDir();
        await refreshFileList();
    } catch (err) {
        console.error('Failed to initialise:', err);
    }
});
</script>
