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
            <span class="toolbar-filename">{{ currentFilename }}</span>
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
                        <span class="notes-hint">Ctrl + number</span>
                    </div>

                    <div class="notes-list">
                        <div v-for="(note, index) in notes"
                             :key="index"
                             class="note-row">
                            <span class="note-number">{{ displayKey(index) }}</span>
                            <input :id="`note-input-${index}`"
                                   type="text"
                                   class="note-input"
                                   :value="note"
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
            </aside>

            <!-- Right Panel: Observations Textarea -->
            <main class="right-panel">
                <div class="right-panel-header">
                    <h2>Observations</h2>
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
                <BaseButton isPrimary @click="handleNew">Create New File</BaseButton>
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
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick, toRaw } from 'vue'
import PromptModal from './components/BaseModal/PromptModal.vue'
import BaseButton from './components/BaseButton/BaseButton.vue'

// ---- State ----

const showNewFileModal = ref(false)
const filePath = ref(null)
const title = ref('')
const description = ref('')
const notes = ref(Array(10).fill(''))
const body = ref('')
const saveStatus = ref('idle')
const fileList = ref([])
const notesDir = ref('')
const textareaRef = ref(null)

// ---- Computed ----

const currentFilename = computed(() => {
  if (!filePath.value) return 'No file selected'
  const parts = filePath.value.split('/')
  return parts[parts.length - 1]
})

const statusLabel = computed(() => {
  switch (saveStatus.value) {
    case 'saved': return 'Saved'
    case 'saving': return 'Saving…'
    case 'unsaved': return 'Unsaved changes'
    default: return 'Ready'
  }
})

// ---- Display Helpers ----

function displayKey(index) {
  // Keys 1–9 map to indices 0–8, key 0 maps to index 9
  return index === 9 ? '0' : String(index + 1)
}

// ---- Note Management ----

function updateNote(index, value) {
  const updated = [...notes.value]
  updated[index] = value
  notes.value = updated
}

function clearNote(index) {
  const updated = [...notes.value]
  updated[index] = ''
  notes.value = updated
}

// ---- Keyboard Shortcuts ----

function handleKeydown(event) {
  const isMod = event.ctrlKey || event.metaKey
  if (!isMod) return

  const key = event.key
  let noteIndex = -1

  if (key >= '1' && key <= '9') {
    noteIndex = parseInt(key) - 1
  } else if (key === '0') {
    noteIndex = 9
  }

  if (noteIndex === -1) return

  const noteText = notes.value[noteIndex]
  if (!noteText) return

  event.preventDefault()

  // Always append on a new line
  if (body.value.length > 0 && !body.value.endsWith('\n')) {
    body.value += '\n'
  }
  body.value += noteText + '\n'

  // Scroll textarea to bottom
  nextTick(() => {
    if (textareaRef.value) {
      textareaRef.value.scrollTop = textareaRef.value.scrollHeight
    }
  })
}

// ---- File Operations ----

async function refreshFileList() {
  try {
    fileList.value = await window.api.file.listFiles()
  } catch {
    fileList.value = []
  }
}

function handleNew() {
  showNewFileModal.value = true
}

async function onNewFileConfirm(name) {
  showNewFileModal.value = false
  if (!name || !name.trim()) return

  try {
    const newPath = await window.api.file.new(name.trim())
    await refreshFileList()
    await loadFile(newPath)
  } catch (err) {
    console.error('Failed to create file:', err)
  }
}

async function handleFileSelect(event) {
  const selectedPath = event.target.value
  if (!selectedPath) return
  await loadFile(selectedPath)
}

async function handleSaveAs() {
  try {
    const newPath = await window.api.file.saveAs({
      title: title.value,
      description: description.value,
      notes: toRaw(notes.value),
      body: body.value
    })

    if (newPath) {
      filePath.value = newPath
      saveStatus.value = 'saved'
      await refreshFileList()
    }
  } catch (err) {
    console.error('Failed to save as:', err)
  }
}

async function loadFile(path) {
  try {
    const data = await window.api.file.open(path)
    // Skip the next 2 watcher triggers (one for [title, description, body],
    // one for the deep notes watcher) to prevent auto-saving loaded data
    skipSaveCount = 2
    filePath.value = data.path
    title.value = data.title
    description.value = data.description
    notes.value = data.notes
    body.value = data.body
    saveStatus.value = 'saved'
  } catch (err) {
    console.error('Failed to open file:', err)
  }
}

// ---- Auto-Save (2s debounce) ----

let saveTimeout = null
let skipSaveCount = 0

function debouncedSave() {
  if (!filePath.value) return
  if (skipSaveCount > 0) {
    skipSaveCount--
    return
  }

  saveStatus.value = 'unsaved'

  if (saveTimeout) clearTimeout(saveTimeout)

  saveTimeout = setTimeout(async () => {
    try {
      saveStatus.value = 'saving'
      await window.api.file.save(filePath.value, {
        title: title.value,
        description: description.value,
        notes: toRaw(notes.value),
        body: body.value
      })
      saveStatus.value = 'saved'
    } catch (err) {
      console.error('Auto-save failed:', err)
      saveStatus.value = 'unsaved'
    }
  }, 2000)
}

watch([title, description, body], debouncedSave)
watch(notes, debouncedSave, { deep: true })

// ---- Init ----

onMounted(async () => {
  try {
    notesDir.value = await window.api.file.ensureDir()
    await refreshFileList()
  } catch (err) {
    console.error('Failed to initialise:', err)
  }
})
</script>
