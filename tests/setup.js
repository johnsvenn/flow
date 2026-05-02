import { vi, beforeEach } from 'vitest'

/**
 * Global mock of window.api to simulate the Electron preload bridge.
 * Each method is a vi.fn() stub that tests can configure as needed.
 */
const mockApi = {
    file: {
        ensureDir: vi.fn().mockResolvedValue('/mock/Documents/Flow'),
        getNotesDir: vi.fn().mockResolvedValue('/mock/Documents/Flow'),
        listFiles: vi.fn().mockResolvedValue([]),
        new: vi.fn().mockResolvedValue('/mock/Documents/Flow/untitled.md'),
        open: vi.fn().mockResolvedValue({
            path: '/mock/test.md',
            title: '',
            description: '',
            notes: Array(10).fill(''),
            body: ''
        }),
        save: vi.fn().mockResolvedValue(true),
        saveAs: vi.fn().mockResolvedValue(null)
    },
    dialog: {
        openFile: vi.fn().mockResolvedValue(null),
        showMessageBox: vi.fn().mockResolvedValue({ response: 0 })
    },
    app: {
        getVersion: vi.fn().mockResolvedValue('0.1.0')
    }
}

Object.defineProperty(window, 'api', {
    value: mockApi,
    writable: true
})

beforeEach(() => {
    // Reset all mocks between tests
    vi.clearAllMocks()

    // Re-apply default resolved values
    mockApi.file.ensureDir.mockResolvedValue('/mock/Documents/Flow')
    mockApi.file.getNotesDir.mockResolvedValue('/mock/Documents/Flow')
    mockApi.file.listFiles.mockResolvedValue([])
    mockApi.file.new.mockResolvedValue('/mock/Documents/Flow/untitled.md')
    mockApi.file.open.mockResolvedValue({
        path: '/mock/test.md',
        title: '',
        description: '',
        notes: Array(10).fill(''),
        body: ''
    })
    mockApi.file.save.mockResolvedValue(true)
    mockApi.file.saveAs.mockResolvedValue(null)
})
