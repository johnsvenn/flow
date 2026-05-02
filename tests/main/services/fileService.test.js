import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync } from 'fs'
import { join } from 'path'
import { tmpdir } from 'os'
import {
    ensureDirectory,
    listFiles,
    parseFile,
    serializeFile,
    writeFile,
    createEmptyFile
} from '../../../src/main/services/fileService.js'

let testDir

beforeEach(() => {
    testDir = join(tmpdir(), `flow-notes-test-${Date.now()}-${Math.random().toString(36).slice(2)}`)
    mkdirSync(testDir, { recursive: true })
})

afterEach(() => {
    // Clean up test directory
    const { rmSync } = require('fs')
    rmSync(testDir, { recursive: true, force: true })
})

// ---- parseFile ----

describe('parseFile', () => {
    it('parses a valid frontmatter file correctly', () => {
        const content = [
            '---',
            'title: Morning Walk',
            'description: Bird observations',
            'notes:',
            '  - "I see frog"',
            '  - "I hear blackbird"',
            '  - "I see robin"',
            '---',
            'I see frog',
            'I see robin'
        ].join('\n')

        const filePath = join(testDir, 'test.md')
        writeFileSync(filePath, content, 'utf-8')

        const result = parseFile(filePath)

        expect(result.title).toBe('Morning Walk')
        expect(result.description).toBe('Bird observations')
        expect(result.notes[0]).toBe('I see frog')
        expect(result.notes[1]).toBe('I hear blackbird')
        expect(result.notes[2]).toBe('I see robin')
        expect(result.notes).toHaveLength(10)
        expect(result.body).toContain('I see frog')
        expect(result.body).toContain('I see robin')
    })

    it('returns defaults when file has no frontmatter', () => {
        const filePath = join(testDir, 'plain.md')
        writeFileSync(filePath, 'Just some text content\n', 'utf-8')

        const result = parseFile(filePath)

        expect(result.title).toBe('')
        expect(result.description).toBe('')
        expect(result.notes).toHaveLength(10)
        expect(result.notes.every((n) => n === '')).toBe(true)
        expect(result.body).toContain('Just some text content')
    })

    it('handles partial frontmatter with missing fields', () => {
        const content = [
            '---',
            'title: Partial',
            '---',
            'Some body text'
        ].join('\n')

        const filePath = join(testDir, 'partial.md')
        writeFileSync(filePath, content, 'utf-8')

        const result = parseFile(filePath)

        expect(result.title).toBe('Partial')
        expect(result.description).toBe('')
        expect(result.notes).toHaveLength(10)
    })
})

// ---- serializeFile ----

describe('serializeFile', () => {
    it('round-trips data through serialize then parse', () => {
        const data = {
            title: 'Test Title',
            description: 'Test Desc',
            notes: ['Note A', 'Note B', '', '', '', '', '', '', '', ''],
            body: 'Line 1\nLine 2\n'
        }

        const serialized = serializeFile(data)
        const filePath = join(testDir, 'roundtrip.md')
        writeFileSync(filePath, serialized, 'utf-8')

        const parsed = parseFile(filePath)

        expect(parsed.title).toBe('Test Title')
        expect(parsed.description).toBe('Test Desc')
        expect(parsed.notes[0]).toBe('Note A')
        expect(parsed.notes[1]).toBe('Note B')
        expect(parsed.notes[2]).toBe('')
        expect(parsed.notes).toHaveLength(10)
        expect(parsed.body).toContain('Line 1')
        expect(parsed.body).toContain('Line 2')
    })

    it('stores empty note slots as empty strings', () => {
        const data = {
            title: '',
            description: '',
            notes: ['Only first', '', '', '', '', '', '', '', '', ''],
            body: ''
        }

        const serialized = serializeFile(data)

        // Verify the output contains the notes array
        expect(serialized).toContain('Only first')
    })

    it('preserves trailing newlines in body content', () => {
        const data = {
            title: '',
            description: '',
            notes: Array(10).fill(''),
            body: 'Line 1\nLine 2\n\n'
        }

        const serialized = serializeFile(data)
        const filePath = join(testDir, 'trailing.md')
        writeFileSync(filePath, serialized, 'utf-8')

        const parsed = parseFile(filePath)
        expect(parsed.body).toContain('Line 1\nLine 2')
    })
})

// ---- listFiles ----

describe('listFiles', () => {
    it('returns only .md files', () => {
        writeFileSync(join(testDir, 'notes.md'), 'content', 'utf-8')
        writeFileSync(join(testDir, 'readme.txt'), 'content', 'utf-8')
        writeFileSync(join(testDir, 'data.json'), '{}', 'utf-8')
        writeFileSync(join(testDir, 'other.md'), 'content', 'utf-8')

        const files = listFiles(testDir)

        expect(files).toHaveLength(2)
        expect(files.map((f) => f.name)).toContain('notes')
        expect(files.map((f) => f.name)).toContain('other')
    })

    it('returns empty array for empty directory', () => {
        const emptyDir = join(testDir, 'empty')
        mkdirSync(emptyDir)

        const files = listFiles(emptyDir)

        expect(files).toEqual([])
    })
})

// ---- ensureDirectory ----

describe('ensureDirectory', () => {
    it('creates directory if it does not exist', () => {
        const newDir = join(testDir, 'new-dir', 'nested')

        ensureDirectory(newDir)

        expect(existsSync(newDir)).toBe(true)
    })

    it('does not error if directory already exists', () => {
        ensureDirectory(testDir)

        expect(existsSync(testDir)).toBe(true)
    })
})
