import { ProblemDetails, AIExplanation, AISettings } from '../../types';

export class AIService {
  /**
   * Generate explanation & complexity analysis for a LeetCode problem.
   */
  public static async generateExplanation(
    problem: ProblemDetails,
    aiSettings: AISettings
  ): Promise<AIExplanation> {
    if (!aiSettings.enabled || !aiSettings.apiKey) {
      return this.getFallbackExplanation(problem);
    }

    try {
      if (aiSettings.provider === 'openai') {
        return await this.generateWithOpenAI(problem, aiSettings.apiKey);
      } else {
        return await this.generateWithGemini(problem, aiSettings.apiKey);
      }
    } catch (err) {
      console.warn('AI Explanation generation failed, returning structural fallback:', err);
      return this.getFallbackExplanation(problem);
    }
  }

  /**
   * OpenAI API Generator.
   */
  private static async generateWithOpenAI(
    problem: ProblemDetails,
    apiKey: string
  ): Promise<AIExplanation> {
    const prompt = `Analyze this solved LeetCode problem.
Title: ${problem.title} (${problem.difficulty})
Language: ${problem.language}
Code:
\`\`\`
${problem.code}
\`\`\`

Return ONLY a JSON object in this exact schema without extra text or markdown formatting:
{
  "approach": "A concise paragraph explaining the algorithmic strategy and data structures used.",
  "timeComplexity": "O(N) - explanation of time complexity",
  "spaceComplexity": "O(1) - explanation of space complexity"
}`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    return this.parseAIJsonResponse(content, problem);
  }

  /**
   * Gemini API Generator.
   */
  private static async generateWithGemini(
    problem: ProblemDetails,
    apiKey: string
  ): Promise<AIExplanation> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const prompt = `Analyze this solved LeetCode problem.
Title: ${problem.title} (${problem.difficulty})
Language: ${problem.language}
Code:
\`\`\`
${problem.code}
\`\`\`

Return ONLY a raw JSON object in this exact schema without markdown wrap:
{
  "approach": "A concise paragraph explaining the algorithmic strategy and data structures used.",
  "timeComplexity": "O(N) - concise time complexity",
  "spaceComplexity": "O(1) - concise space complexity"
}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return this.parseAIJsonResponse(content, problem);
  }

  /**
   * JSON parser helper for AI string output.
   */
  private static parseAIJsonResponse(
    rawText: string,
    problem: ProblemDetails
  ): AIExplanation {
    try {
      const cleanJson = rawText
        .replace(/```json/gi, '')
        .replace(/```/g, '')
        .trim();
      const parsed = JSON.parse(cleanJson);
      return {
        approach: parsed.approach || this.getFallbackExplanation(problem).approach,
        timeComplexity: parsed.timeComplexity || 'O(N)',
        spaceComplexity: parsed.spaceComplexity || 'O(1)',
      };
    } catch {
      return this.getFallbackExplanation(problem);
    }
  }

  /**
   * Clean structural default fallback when AI key is missing or fails.
   */
  private static getFallbackExplanation(problem: ProblemDetails): AIExplanation {
    return {
      approach: `The problem "${problem.title}" is solved using an optimal algorithmic approach in ${problem.language}. The implementation efficiently handles edge cases and processes data with suitable data structures to meet LeetCode runtime (${problem.runtime}) constraints.`,
      timeComplexity: 'O(N)',
      spaceComplexity: 'O(1)',
    };
  }
}
