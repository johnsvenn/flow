import matter from 'gray-matter';
import { basename, extname, join } from 'path';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'fs';

/*
 * Ensure a directory exists, creating it (and parents) if necessary.
 */
export function ensureDirectory(dirPath) {
    mkdirSync(dirPath, { recursive: true });
}

/**
 * List all .md files in a directory.
 * Returns an array of { name, path } objects sorted alphabetically.
 */
export function listFiles(dirPath) {
    if (!existsSync(dirPath)) return [];

    return readdirSync(dirPath)
        .filter((f) => extname(f).toLowerCase() === '.md')
        .sort((a, b) => a.localeCompare(b))
        .map((f) => ({
            name: basename(f, '.md'),
            path: join(dirPath, f)
        }));
}

/**
 * Parse a .md file with YAML frontmatter.
 * Returns { title, description, notes, body }.
 */
export function parseFile(filePath) {
    const raw = readFileSync(filePath, 'utf-8');
    const { data, content } = matter(raw);

    return {
        title: data.title || '',
        description: data.description || '',
        notes: normaliseNotes(data.notes),
        body: content
    };
}

/**
 * Serialize title, description, notes, and body into a frontmatter string.
 */
export function serializeFile({ title, description, notes, body }) {
    const frontmatter = {
        title: title || '',
        description: description || '',
        notes: normaliseNotes(notes)
    };

    return matter.stringify(body || '', frontmatter);
}

/**
 * Write content to a file, creating parent directories if needed.
 */
export function writeFile(filePath, content) {
    const dir = join(filePath, '..');
    mkdirSync(dir, { recursive: true });
    writeFileSync(filePath, content, 'utf-8');
}

/**
 * Create an empty notes file with default frontmatter.
 */
export function createEmptyFile(filePath) {
    const content = serializeFile({
        title: '',
        description: '',
        notes: Array(10).fill(''),
        body: ''
    });
    writeFile(filePath, content);
}

/**
 * Ensure the notes array is always exactly 10 entries long,
 * padding with empty strings or truncating as needed.
 */
function normaliseNotes(notes) {
    const arr = Array.isArray(notes) ? notes.map((n) => (n == null ? '' : String(n))) : [];
    while (arr.length < 10) arr.push('');
    return arr.slice(0, 10);
}
