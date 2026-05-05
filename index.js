#!/usr/bin/env node
'use strict';

require('dotenv').config();

const readline = require('readline');
const { Agent } = require('./src/agent');
const ui = require('./src/ui');

async function main() {
  ui.printWelcome();

  let agent;
  try {
    agent = new Agent();
  } catch (err) {
    ui.printError(err.message);
    process.exit(1);
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true,
  });

  // Ensure clean exit on Ctrl+C
  rl.on('close', () => {
    ui.printGoodbye();
    process.exit(0);
  });

  const askQuestion = () => {
    rl.question(ui.prompt(), async (input) => {
      const trimmed = input.trim();

      if (!trimmed) {
        askQuestion();
        return;
      }

      const lower = trimmed.toLowerCase();
      if (lower === 'exit' || lower === 'quit' || lower === 'bye') {
        rl.close();
        return;
      }

      try {
        await agent.run(trimmed);
      } catch (err) {
        ui.printError(err.message);
      }

      askQuestion();
    });
  };

  askQuestion();
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
