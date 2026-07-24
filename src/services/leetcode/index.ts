import { ProblemDetails, Difficulty } from '../../types';

export class LeetCodeExtractor {
  /**
   * Extract problem title slug from window location path.
   * e.g. /problems/two-sum/submissions/ -> "two-sum"
   */
  public static getTitleSlug(): string {
    const match = window.location.pathname.match(/\/problems\/([^/]+)/);
    return match ? match[1] : '';
  }

  /**
   * Fetch problem metadata from LeetCode GraphQL API.
   */
  public static async fetchProblemDataFromGraphQL(titleSlug: string): Promise<{
    id: string;
    title: string;
    difficulty: Difficulty;
    description: string;
    tags: string[];
    url: string;
  } | null> {
    const isCn = window.location.hostname.includes('leetcode.cn');
    const endpoint = isCn ? 'https://leetcode.cn/graphql' : 'https://leetcode.com/graphql';

    const query = `
      query questionData($titleSlug: String!) {
        question(titleSlug: $titleSlug) {
          questionId
          questionFrontendId
          title
          titleSlug
          difficulty
          content
          topicTags {
            name
          }
        }
      }
    `;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          variables: { titleSlug },
        }),
      });

      if (!res.ok) return null;
      const data = await res.json();
      const q = data.data?.question;

      if (!q) return null;

      // Clean HTML tags from content description
      const tempEl = document.createElement('div');
      tempEl.innerHTML = q.content || '';
      const textDescription = tempEl.textContent || tempEl.innerText || '';

      return {
        id: q.questionFrontendId || q.questionId || '0',
        title: q.title || titleSlug,
        difficulty: (q.difficulty as Difficulty) || 'Easy',
        description: textDescription.trim(),
        tags: (q.topicTags || []).map((t: { name: string }) => t.name),
        url: `https://${window.location.hostname}/problems/${titleSlug}/`,
      };
    } catch (err) {
      console.warn('LeetCode GraphQL fetch error:', err);
      return null;
    }
  }

  /**
   * Extract submitted source code from DOM / Monaco Editor / CodeMirror.
   */
  public static extractCodeFromDOM(): string {
    // 1. Monaco Editor lines
    const monacoLines = document.querySelectorAll('.monaco-editor .view-line');
    if (monacoLines && monacoLines.length > 0) {
      const lines: string[] = [];
      monacoLines.forEach((line) => {
        lines.push((line as HTMLElement).innerText || (line as HTMLElement).textContent || '');
      });
      const code = lines.join('\n');
      if (code.trim()) return code;
    }

    // 2. CodeMirror lines fallback
    const codeMirror = document.querySelector('.CodeMirror') as Element & { CodeMirror?: { getValue: () => string } };
    if (codeMirror && codeMirror.CodeMirror) {
      return codeMirror.CodeMirror.getValue();
    }

    // 3. Pre / Code element fallback
    const codeEl = document.querySelector('code, pre');
    if (codeEl && codeEl.textContent) {
      return codeEl.textContent;
    }

    return '';
  }

  /**
   * Extract submitted language from DOM UI selector.
   */
  public static extractLanguageFromDOM(): string {
    // 1. Active dropdown or language button
    const langBtn = document.querySelector(
      '[data-cy="lang-select"], button[id^="headlessui-listbox-button"], [class*="language-select"]'
    );
    if (langBtn && langBtn.textContent) {
      return langBtn.textContent.trim();
    }

    // 2. LeetCode submission modal language header
    const modalLang = document.querySelector('[class*="language"], [data-e2e-locator="submission-language"]');
    if (modalLang && modalLang.textContent) {
      return modalLang.textContent.trim();
    }

    return 'Python'; // Default fallback
  }

  /**
   * Extract submission verdict metrics (Runtime, Memory) from DOM.
   */
  public static extractMetricsFromDOM(): { runtime: string; memory: string } {
    let runtime = 'N/A';
    let memory = 'N/A';

    const textContent = document.body.innerText || '';

    // Match Runtime: 35 ms or Runtime: 0 ms
    const runtimeMatch = textContent.match(/Runtime:\s*([\d.]+\s*(?:ms|s))/i) ||
      textContent.match(/Runtime\s*([\d.]+\s*ms)/i);
    if (runtimeMatch) {
      runtime = runtimeMatch[1];
    }

    // Match Memory: 18 MB or Memory: 14.2 MB
    const memoryMatch = textContent.match(/Memory:\s*([\d.]+\s*(?:MB|KB|GB))/i) ||
      textContent.match(/Memory\s*([\d.]+\s*MB)/i);
    if (memoryMatch) {
      memory = memoryMatch[1];
    }

    return { runtime, memory };
  }

  /**
   * Extract complete problem details payload.
   */
  public static async extractCompletePayload(): Promise<ProblemDetails | null> {
    const slug = this.getTitleSlug();
    if (!slug) return null;

    const graphqlData = await this.fetchProblemDataFromGraphQL(slug);
    const code = this.extractCodeFromDOM();
    const language = this.extractLanguageFromDOM();
    const metrics = this.extractMetricsFromDOM();

    if (!code) {
      console.warn('Could not extract source code from DOM.');
      return null;
    }

    return {
      id: graphqlData?.id || '1',
      title: graphqlData?.title || slug.replace(/-/g, ' '),
      titleSlug: slug,
      difficulty: graphqlData?.difficulty || 'Easy',
      url: graphqlData?.url || `https://${window.location.hostname}/problems/${slug}/`,
      description: graphqlData?.description || '',
      tags: graphqlData?.tags || [],
      runtime: metrics.runtime,
      memory: metrics.memory,
      language: language,
      code: code,
      timestamp: new Date().toISOString(),
    };
  }
}
