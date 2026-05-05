"use strict";

const OpenAI = require("openai");
const tools = require("./tools");
const ui = require("./ui");
const { SYSTEM_PROMPT } = require("./prompts");

const MAX_ITERATIONS = 20;

class Agent {
  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY is not set. Copy .env.example to .env and add your key.",
      );
    }
    this.client = new OpenAI({
      apiKey: process.env.GEMINI_API_KEY,
      baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
    });
    this.model = "gemini-3-flash-preview";
    this.history = [];
  }

  async run(userMessage) {
    this.history.push({ role: "user", content: userMessage });

    let iteration = 0;

    while (iteration < MAX_ITERATIONS) {
      iteration++;
      ui.printThinking();

      let response;
      try {
        response = await this.client.chat.completions.create({
          model: this.model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...this.history,
          ],
          tools: tools.definitions,
          tool_choice: "auto",
        });
      } catch (err) {
        ui.clearThinking();
        throw new Error(`OpenAI API error: ${err.message}`);
      }

      ui.clearThinking();

      const message = response.choices[0].message;

      this.history.push(message);

      if (!message.tool_calls || message.tool_calls.length === 0) {
        ui.printAssistant(message.content);
        break;
      }

      for (const toolCall of message.tool_calls) {
        const toolName = toolCall.function.name;
        let toolArgs;
        try {
          toolArgs = JSON.parse(toolCall.function.arguments);
        } catch {
          toolArgs = {};
        }

        if (toolName !== "think") {
          ui.printToolCall(toolName, toolArgs);
        }

        const result = await tools.execute(toolName, toolArgs);

        if (toolName !== "think") {
          ui.printToolResult(result);
        }

        this.history.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });

        if (toolName === "finish") {
          ui.printAssistant(result.summary);
          return;
        }
      }
    }

    if (iteration >= MAX_ITERATIONS) {
      ui.printAssistant(
        "⚠️  Reached maximum iteration limit. The task may be incomplete.",
      );
    }
  }
}

module.exports = { Agent };
