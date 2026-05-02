import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import App from '../../src/renderer/App.vue'

/**
 * Helper to mount App.vue and wait for the onMounted lifecycle to complete.
 */
async function mountApp(options = {}) {
    const wrapper = mount(App, {
        ...options
    })
    await flushPromises()
    return wrapper
}

/**
 * Helper: simulate selecting a file in the UI.
 * Assumes window.api.file.listFiles and window.api.file.open are mocked BEFORE mounting.
 */
async function selectFileInApp(wrapper, path = '/mock/test.md') {
    const select = wrapper.find('#file-selector')
    select.element.value = path
    await select.trigger('change')
    await flushPromises()
    if (window.api.file.save && window.api.file.save.mockClear) {
        window.api.file.save.mockClear()
    }
}

function setupMockFile() {
    window.api.file.open.mockResolvedValue({
        path: '/mock/test.md',
        title: 'Test',
        description: '',
        notes: Array(10).fill(''),
        body: 'Initial'
    })
    window.api.file.listFiles.mockResolvedValue([
        { name: 'test', path: '/mock/test.md' }
    ])
}

// ---- Rendering ----

describe('Rendering', () => {
    it('renders empty state initially', async () => {
        const wrapper = await mountApp()
        expect(wrapper.find('.empty-state').exists()).toBe(true)
        expect(wrapper.find('.main-content').exists()).toBe(false)
    })

    it('renders all 10 note input fields', async () => {
        setupMockFile()
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        for (let i = 0; i < 10; i++) {
            expect(wrapper.find(`#note-input-${i}`).exists()).toBe(true)
        }
    })

    it('renders title and description inputs', async () => {
        setupMockFile()
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        expect(wrapper.find('#field-title').exists()).toBe(true)
        expect(wrapper.find('#field-description').exists()).toBe(true)
    })

    it('renders the observations textarea', async () => {
        setupMockFile()
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        expect(wrapper.find('#body-textarea').exists()).toBe(true)
    })

    it('renders file toolbar buttons', async () => {
        const wrapper = await mountApp()

        expect(wrapper.find('#btn-new').exists()).toBe(true)
        expect(wrapper.find('#btn-save-as').exists()).toBe(true)
        expect(wrapper.find('#file-selector').exists()).toBe(true)
    })

    it('renders status bar', async () => {
        const wrapper = await mountApp()

        expect(wrapper.find('.status-bar').exists()).toBe(true)
        expect(wrapper.find('.status-indicator').exists()).toBe(true)
    })
})

// ---- Keyboard Shortcuts ----

describe('Keyboard shortcuts', () => {
    beforeEach(() => {
        setupMockFile()
    })

    it('Ctrl+1 appends note 1 to body', async () => {
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        // Set note at index 0
        await wrapper.find('#note-input-0').setValue('I see frog')

        // Focus textarea and trigger Ctrl+1
        const textarea = wrapper.find('#body-textarea')
        await textarea.trigger('keydown', { key: '1', ctrlKey: true })

        expect(wrapper.find('#body-textarea').element.value).toContain('I see frog')
    })

    it('Ctrl+0 appends note 10 to body', async () => {
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        // Set note at index 9
        await wrapper.find('#note-input-9').setValue('I see owl')

        const textarea = wrapper.find('#body-textarea')
        await textarea.trigger('keydown', { key: '0', ctrlKey: true })

        expect(textarea.element.value).toContain('I see owl')
    })

    it('shortcut with empty note does nothing', async () => {
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        const textarea = wrapper.find('#body-textarea')
        await textarea.trigger('keydown', { key: '3', ctrlKey: true })

        expect(textarea.element.value).toBe('Initial') // Initial comes from mock
    })

    it('shortcut always appends on new line', async () => {
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        // Set initial body without trailing newline
        await wrapper.find('#body-textarea').setValue('Existing text')
        await wrapper.find('#note-input-0').setValue('New note')

        const textarea = wrapper.find('#body-textarea')
        await textarea.trigger('keydown', { key: '1', ctrlKey: true })

        const value = textarea.element.value
        expect(value).toContain('Existing text\nNew note')
    })

    it('shortcut when body is empty does not add leading newline', async () => {
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        await wrapper.find('#body-textarea').setValue('')
        await wrapper.find('#note-input-0').setValue('First note')

        const textarea = wrapper.find('#body-textarea')
        await textarea.trigger('keydown', { key: '1', ctrlKey: true })

        const value = textarea.element.value
        expect(value).not.toMatch(/^\n/)
        expect(value).toContain('First note')
    })

    it('multiple rapid shortcuts append in order', async () => {
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        await wrapper.find('#note-input-0').setValue('Note A')
        await wrapper.find('#note-input-1').setValue('Note B')

        const textarea = wrapper.find('#body-textarea')
        await textarea.trigger('keydown', { key: '1', ctrlKey: true })
        await textarea.trigger('keydown', { key: '2', ctrlKey: true })

        const value = textarea.element.value
        const indexA = value.indexOf('Note A')
        const indexB = value.indexOf('Note B')
        expect(indexA).toBeLessThan(indexB)
    })
})

// ---- Auto-save ----

describe('Auto-save', () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it('triggers save after 2s debounce', async () => {
        setupMockFile()
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        // Modify body
        await wrapper.find('#body-textarea').setValue('Updated text')
        await flushPromises()

        // Advance timer by 2 seconds
        vi.advanceTimersByTime(2000)
        await flushPromises()

        expect(window.api.file.save).toHaveBeenCalled()
    })

    it('does not save before 2s', async () => {
        setupMockFile()
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        await wrapper.find('#body-textarea').setValue('Changed')
        await flushPromises()

        // Only advance 1 second
        vi.advanceTimersByTime(1000)
        await flushPromises()

        expect(window.api.file.save).not.toHaveBeenCalled()
    })

    it('resets debounce on continued typing', async () => {
        setupMockFile()
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        // Type, wait 1s, type again
        await wrapper.find('#body-textarea').setValue('A')
        await flushPromises()
        vi.advanceTimersByTime(1000)

        await wrapper.find('#body-textarea').setValue('AB')
        await flushPromises()

        // Wait full 2s from last change
        vi.advanceTimersByTime(2000)
        await flushPromises()

        expect(window.api.file.save).toHaveBeenCalledTimes(1)
    })

    it('updates status to saved after save completes', async () => {
        setupMockFile()
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        await wrapper.find('#body-textarea').setValue('New content')
        await flushPromises()

        vi.advanceTimersByTime(2000)
        await flushPromises()

        expect(wrapper.find('.status-text').text()).toBe('Saved')
    })
})

// ---- File Operations ----

describe('File operations', () => {
    it('new file resets all fields', async () => {
        // Set some data first by opening a file
        setupMockFile()
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        await wrapper.find('#field-title').setValue('Old Title')
        await wrapper.find('#body-textarea').setValue('Old body')

        window.api.file.new.mockResolvedValue('/mock/Documents/Flow/untitled.md')
        window.api.file.open.mockResolvedValue({
            path: '/mock/Documents/Flow/untitled.md',
            title: '',
            description: '',
            notes: Array(10).fill(''),
            body: ''
        })

        await wrapper.find('#btn-new').trigger('click')
        await flushPromises()

        // Find the PromptModal and emit confirm
        const modal = wrapper.findComponent({ name: 'PromptModal' })
        await modal.vm.$emit('confirm', 'untitled')
        await flushPromises()

        expect(window.api.file.new).toHaveBeenCalledWith('untitled')
        expect(wrapper.find('#field-title').element.value).toBe('')
        expect(wrapper.find('#body-textarea').element.value).toBe('')
    })

    it('open file populates fields from frontmatter', async () => {
        window.api.file.open.mockResolvedValue({
            path: '/mock/nature.md',
            title: 'Nature Walk',
            description: 'Morning observations',
            notes: ['I see frog', 'I hear bird', '', '', '', '', '', '', '', ''],
            body: 'I see frog\nI hear bird\n'
        })

        window.api.file.listFiles.mockResolvedValue([
            { name: 'nature', path: '/mock/nature.md' }
        ])

        const wrapper = await mountApp()
        await flushPromises()

        const select = wrapper.find('#file-selector')
        await select.setValue('/mock/nature.md')
        await flushPromises()

        expect(wrapper.find('#field-title').element.value).toBe('Nature Walk')
        expect(wrapper.find('#field-description').element.value).toBe('Morning observations')
        expect(wrapper.find('#note-input-0').element.value).toBe('I see frog')
        expect(wrapper.find('#note-input-1').element.value).toBe('I hear bird')
        expect(wrapper.find('#body-textarea').element.value).toContain('I see frog')
    })

    it('save as calls saveAs API', async () => {
        window.api.file.saveAs.mockResolvedValue('/mock/saved.md')

        setupMockFile()
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)
        await wrapper.find('#field-title').setValue('My Notes')

        await wrapper.find('#btn-save-as').trigger('click')
        await flushPromises()

        expect(window.api.file.saveAs).toHaveBeenCalledWith(
            expect.objectContaining({ title: 'My Notes' })
        )
    })

    it('file selector lists available files', async () => {
        window.api.file.listFiles.mockResolvedValue([
            { name: 'morning', path: '/mock/morning.md' },
            { name: 'evening', path: '/mock/evening.md' }
        ])

        const wrapper = await mountApp()

        const options = wrapper.findAll('#file-selector option')
        // First option is the placeholder
        expect(options.length).toBe(3)
        expect(options[1].text()).toBe('morning')
        expect(options[2].text()).toBe('evening')
    })

    it('switching files loads new file data', async () => {
        window.api.file.listFiles.mockResolvedValue([
            { name: 'file-a', path: '/mock/file-a.md' },
            { name: 'file-b', path: '/mock/file-b.md' }
        ])

        window.api.file.open
            .mockResolvedValueOnce({
                path: '/mock/file-a.md',
                title: 'File A',
                description: '',
                notes: Array(10).fill(''),
                body: 'Content A'
            })
            .mockResolvedValueOnce({
                path: '/mock/file-b.md',
                title: 'File B',
                description: '',
                notes: Array(10).fill(''),
                body: 'Content B'
            })

        const wrapper = await mountApp()

        // Select file A
        await wrapper.find('#file-selector').setValue('/mock/file-a.md')
        await flushPromises()
        expect(wrapper.find('#field-title').element.value).toBe('File A')

        // Switch to file B
        await wrapper.find('#file-selector').setValue('/mock/file-b.md')
        await flushPromises()
        expect(wrapper.find('#field-title').element.value).toBe('File B')
    })
})

// ---- Note Management ----

describe('Note management', () => {
    beforeEach(() => {
        setupMockFile()
    })

    it('editing a note updates the notes array', async () => {
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        await wrapper.find('#note-input-2').setValue('I see robin')

        // Verify the input reflects the new value
        expect(wrapper.find('#note-input-2').element.value).toBe('I see robin')
    })

    it('delete button clears the note', async () => {
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        await wrapper.find('#note-input-1').setValue('I hear blackbird')
        expect(wrapper.find('#note-input-1').element.value).toBe('I hear blackbird')

        await wrapper.find('#note-delete-1').trigger('click')
        expect(wrapper.find('#note-input-1').element.value).toBe('')
    })

    it('delete button does not remove the input field', async () => {
        const wrapper = await mountApp()
        await selectFileInApp(wrapper)

        await wrapper.find('#note-input-1').setValue('Some note')
        await wrapper.find('#note-delete-1').trigger('click')

        // Input should still exist
        expect(wrapper.find('#note-input-1').exists()).toBe(true)
    })
})
