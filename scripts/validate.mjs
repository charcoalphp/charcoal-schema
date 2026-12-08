#!/usr/bin/env node
/**
 * Validate Charcoal JSON files against the schemas of this repo.
 *
 * Usage:
 *   node scripts/validate.mjs <project-root>...
 *       Finds metadata/ and config/ JSON files in each root and picks the
 *       schema with the same patterns as docs/vscode-default-config.json.
 *   node scripts/validate.mjs --schema model.json <file-or-glob>...
 *       Validates the given files against one schema.
 *
 * Options:
 *   --quiet   Only print files with errors.
 */

import { readFileSync, globSync, statSync } from 'node:fs';
import { resolve, basename, dirname, sep } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import Ajv from 'ajv';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Same mappings as the IDE config. A file can match more than one schema
// (VSCode applies all of them).
const mappings = [
    {
        schema: 'model.json',
        patterns: ['model', 'models', 'object', 'objects', 'attachment', 'attachments', 'mixin', 'mixins', 'contract', 'contracts']
            .map((dir) => `metadata/**/${dir}/**/*.json`),
    },
    {
        schema: 'template.json',
        patterns: ['metadata/**/template/**/*.json', 'metadata/**/templates/**/*.json'],
    },
    { schema: 'config.json', patterns: ['config/**/*.json'] },
    { schema: 'config/admin.json', patterns: ['config/admin/**/*.json'] },
];

// Local config files can hold credentials: never read them.
const skip = (file) => /\.local\.json$/.test(file);

const args = process.argv.slice(2);
const quiet = args.includes('--quiet');
const schemaIndex = args.indexOf('--schema');
const forcedSchema = schemaIndex >= 0 ? args[schemaIndex + 1] : null;
const inputs = args.filter((arg, i) => !arg.startsWith('--') && (schemaIndex < 0 || i !== schemaIndex + 1));

if (!inputs.length) {
    console.error('Usage: node scripts/validate.mjs [--quiet] [--schema <schema.json>] <project-root | file | glob>...');
    process.exit(2);
}

// Load every schema of the repo. Their `$id` values are plain names, so the
// file URL is used instead: relative `$ref` paths then resolve like in the IDE.
const ajv = new Ajv({ allErrors: true, strict: false, validateFormats: false });
const schemaFiles = globSync('**/*.json', { cwd: repo })
    .filter((file) => !file.startsWith('node_modules') && !file.startsWith('docs') && !/^package(-lock)?\.json$/.test(file));
for (const file of schemaFiles) {
    const schema = JSON.parse(readFileSync(resolve(repo, file), 'utf8'));
    schema.$id = pathToFileURL(resolve(repo, file)).href;
    ajv.addSchema(schema);
}
const validators = new Map();
const getValidator = (schemaFile) => {
    const id = pathToFileURL(resolve(repo, schemaFile)).href;
    if (!validators.has(id)) {
        validators.set(id, ajv.getSchema(id));
    }
    return validators.get(id);
};

// Build the list of [file, schemas] to check.
const jobs = [];
for (const input of inputs) {
    if (forcedSchema) {
        const files = globSync(input).filter((file) => !skip(file));
        files.forEach((file) => jobs.push({ file: resolve(file), name: file, schemas: [forcedSchema] }));
        continue;
    }
    if (!statSync(input, { throwIfNoEntry: false })?.isDirectory()) {
        console.error(`Not a directory: ${input}`);
        process.exit(2);
    }
    const root = resolve(input);
    const found = new Map();
    for (const { schema, patterns } of mappings) {
        for (const pattern of patterns) {
            for (const file of globSync(pattern, { cwd: root })) {
                if (skip(file)) continue;
                const list = found.get(file) ?? new Set();
                list.add(schema);
                found.set(file, list);
            }
        }
    }
    for (const [file, schemas] of found) {
        jobs.push({ file: resolve(root, file), name: `${basename(root)}/${file}`, schemas: [...schemas] });
    }
}

let failed = 0;
for (const { file, name: rawName, schemas } of jobs.sort((a, b) => a.file.localeCompare(b.file))) {
    const name = rawName.split(sep).join('/');
    let data;
    try {
        data = JSON.parse(readFileSync(file, 'utf8'));
    } catch (error) {
        failed++;
        console.log(`✗ ${name}\n    invalid JSON: ${error.message}`);
        continue;
    }
    const messages = new Set();
    for (const schema of schemas) {
        const validate = getValidator(schema);
        if (!validate(data)) {
            for (const error of validate.errors) {
                // Skip summary errors: the detail is already in the list.
                if (['if', 'anyOf', 'oneOf', 'allOf'].includes(error.keyword)) continue;
                const extra = error.params.additionalProperty
                    ?? error.params.propertyName
                    ?? error.params.allowedValues?.join(', ')
                    ?? '';
                messages.add(`[${schema}] ${error.instancePath || '/'} ${error.message}${extra ? `: ${extra}` : ''}`);
            }
        }
    }
    if (messages.size) {
        failed++;
        console.log(`✗ ${name}`);
        messages.forEach((message) => console.log(`    ${message}`));
    } else if (!quiet) {
        console.log(`✓ ${name}`);
    }
}

console.log(`\n${jobs.length - failed}/${jobs.length} files valid.`);
process.exit(failed ? 1 : 0);
