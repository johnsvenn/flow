import matter from 'gray-matter';
import { basename, extname, join } from 'path';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'fs';

export const MAX_NOTES = 20;

/**
 * Ensure a directory exists, creating it (and parents) if necessary.
 *
 * @param {string} dirPath - The path to the directory.
 * @returns {void}
 */
export function ensureDirectory(dirPath) {
    mkdirSync(dirPath, { recursive: true });
}

/**
 * List all .md files in a directory.
 *
 * @param {string} dirPath - The path to the directory to list.
 * @returns {Array<{name: string, path: string}>} Array of file objects sorted alphabetically.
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
 *
 * @param {string} filePath - The path to the file to parse.
 * @returns {{title: string, description: string, notes: string[], body: string}} The parsed file data.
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
 *
 * @param {Object} data - The data to serialize.
 * @param {string} data.title - The title of the note.
 * @param {string} data.description - The description of the note.
 * @param {string[]} data.notes - The array of shortcut notes.
 * @param {string} data.body - The main body content.
 * @returns {string} The serialized markdown string with frontmatter.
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
 *
 * @param {string} filePath - The path to the file to write.
 * @param {string} content - The content to write.
 * @returns {void}
 */
export function writeFile(filePath, content) {
    const dir = join(filePath, '..');
    mkdirSync(dir, { recursive: true });
    writeFileSync(filePath, content, 'utf-8');
}

/**
 * Create an empty notes file with default frontmatter.
 *
 * @param {string} filePath - The path to the new file.
 * @returns {void}
 */
export function createEmptyFile(filePath) {
    const content = serializeFile({
        title: '',
        description: '',
        notes: Array(MAX_NOTES).fill(''),
        body: ''
    });
    writeFile(filePath, content);
}

/**
 * Ensure the notes array is always exactly MAX_NOTES entries long,
 * padding with empty strings or truncating as needed.
 *
 * @param {string[]} notes - The input notes array.
 * @returns {string[]} The normalised notes array.
 */
function normaliseNotes(notes) {
    const arr = Array.isArray(notes) ? notes.map((n) => (n == null ? '' : String(n))) : [];
    while (arr.length < MAX_NOTES) arr.push('');
    return arr.slice(0, MAX_NOTES);
}
