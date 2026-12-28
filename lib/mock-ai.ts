import type { Interpretation, AIResponse } from "./parser.ts";
import type { Student } from "./storage.ts";
import { parseInstruction, parseAIResponse } from "./parser.ts";

export type { AIResponse };

/**
 * Simulated AI parser. Reuses the existing regex parser to extract
 * entities, then wraps the result in an AIResponse structure and
 * passes it through parseAIResponse() — the same adapter the real
 * AI provider will use. This demonstrates the full AI workflow
 * without calling any external service.
 */
export function mockParseInstruction(text: string, students: Student[] = []): Interpretation {
  // Step 1: Extract entities using existing regex parser (simulates AI NLP)
  const parsed = parseInstruction(text, students);

  // Step 2: Convert to AIResponse structure (simulates AI JSON output)
  const aiResponse: AIResponse = {
    understood: parsed.understood,
    actions: parsed.proposedActions.map((a) => ({
      type: a.type,
      description: a.description,
      data: a.data,
    })),
    ambiguous: parsed.ambiguous,
  };

  // Step 3: Pass through the same validation adapter as real AI
  try {
    return parseAIResponse(aiResponse, students);
  } catch {
    // If adapter rejects, fall back to regex parser output
    return parsed;
  }
}