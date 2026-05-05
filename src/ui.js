'use strict';

const chalk = require('chalk');

const LOGO = `
╔═══════════════════════════════════════════╗
║          AI Agent CLI Tool  🤖            ║
║   Conversational agent powered by OpenAI  ║
╚═══════════════════════════════════════════╝
`;

function printWelcome() {
  console.log(chalk.cyan(LOGO));
  console.log(chalk.gray('Type your instructions in plain English.'));
  console.log(chalk.gray('Type "exit" or "quit" to leave.\n'));
}

function printGoodbye() {
  console.log(chalk.cyan('\n👋  Goodbye!\n'));
}

function prompt() {
  return chalk.green('\n🧑  You: ');
}

function printUser(message) {
}

function printAssistant(message) {
  if (!message) return;
  console.log(chalk.blue('\n🤖  Agent: ') + chalk.white(message));
}

function printThinking() {
  process.stdout.write(chalk.gray('\n⏳  Thinking…'));
}

function clearThinking() {
  process.stdout.write('\r' + ' '.repeat(20) + '\r');
}

function printToolCall(toolName, args) {
  console.log(chalk.yellow(`\n🔧  [tool] ${toolName}`) + chalk.gray(` — ${JSON.stringify(args)}`));
}

function printToolResult(result) {
  const summary =
    typeof result === 'string'
      ? result.slice(0, 120)
      : JSON.stringify(result).slice(0, 120);
  console.log(chalk.gray(`   ↳ ${summary}${summary.length >= 120 ? '…' : ''}`));
}

function printError(message) {
  console.error(chalk.red(`\n❌  Error: ${message}\n`));
}

function printStep(label, text) {
  console.log(chalk.magenta(`\n💭  [${label}] `) + chalk.gray(text));
}

module.exports = {
  printWelcome,
  printGoodbye,
  prompt,
  printUser,
  printAssistant,
  printThinking,
  clearThinking,
  printToolCall,
  printToolResult,
  printError,
  printStep,
};
