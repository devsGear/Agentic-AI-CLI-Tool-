'use strict';

const fs = require('fs');
const path = require('path');
const ui = require('./ui');

const definitions = [
  {
    type: 'function',
    function: {
      name: 'think',
      description:
        'Record an internal reasoning step. Use this to plan your next action before writing any files. Does not produce visible output to the user.',
      parameters: {
        type: 'object',
        properties: {
          thought: {
            type: 'string',
            description: 'Your reasoning about what to do next.',
          },
        },
        required: ['thought'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'write_file',
      description: 'Write (or overwrite) a file with the given content.',
      parameters: {
        type: 'object',
        properties: {
          file_path: {
            type: 'string',
            description:
              'Relative file path from the current working directory (e.g. output/index.html).',
          },
          content: {
            type: 'string',
            description: 'Full content to write to the file.',
          },
        },
        required: ['file_path', 'content'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'read_file',
      description: 'Read the contents of an existing file.',
      parameters: {
        type: 'object',
        properties: {
          file_path: {
            type: 'string',
            description: 'Relative file path to read.',
          },
        },
        required: ['file_path'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_files',
      description: 'List files and directories inside a directory.',
      parameters: {
        type: 'object',
        properties: {
          directory: {
            type: 'string',
            description: 'Relative directory path (e.g. output or .).',
          },
        },
        required: ['directory'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'finish',
      description:
        'Signal that the current task is complete. Call this after all files have been written and verified.',
      parameters: {
        type: 'object',
        properties: {
          summary: {
            type: 'string',
            description: 'A short summary of what was accomplished.',
          },
        },
        required: ['summary'],
      },
    },
  },
];

function think({ thought }) {
  ui.printStep('think', thought);
  return { status: 'ok', message: 'Thought recorded.' };
}

function write_file({ file_path, content }) {
  const abs = path.resolve(process.cwd(), file_path);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, 'utf8');
  return {
    status: 'ok',
    message: `File written: ${file_path} (${content.length} bytes)`,
  };
}

function read_file({ file_path }) {
  const abs = path.resolve(process.cwd(), file_path);
  if (!fs.existsSync(abs)) {
    return { status: 'error', message: `File not found: ${file_path}` };
  }
  const content = fs.readFileSync(abs, 'utf8');
  return { status: 'ok', content, size: content.length };
}

function list_files({ directory }) {
  const abs = path.resolve(process.cwd(), directory);
  if (!fs.existsSync(abs)) {
    return { status: 'error', message: `Directory not found: ${directory}` };
  }
  const entries = fs.readdirSync(abs, { withFileTypes: true });
  const files = entries.map((e) => ({
    name: e.name,
    type: e.isDirectory() ? 'directory' : 'file',
  }));
  return { status: 'ok', directory, files };
}

function finish({ summary }) {
  return { status: 'finished', summary };
}


async function execute(name, args) {
  const handlers = { think, write_file, read_file, list_files, finish };
  if (!handlers[name]) {
    return { status: 'error', message: `Unknown tool: ${name}` };
  }
  return handlers[name](args);
}

module.exports = { definitions, execute };
