import { GitHubConfig, ProblemDetails, AIExplanation, StatsData, SyncedProblemRecord } from '../../types';
import { getLanguageExtension, getProblemFolderName } from '../../utils/language';
import {
  generateProblemReadme,
  generateMainReadme,
  generateStatsJson,
  calculateUpdatedStats,
} from '../../utils/markdown';
import { StorageService } from '../storage';

export interface GitHubFileMeta {
  sha: string;
  content: string; // raw utf8 content
}

export class GitHubService {
  private config: GitHubConfig;

  constructor(config: GitHubConfig) {
    this.config = config;
  }

  private get headers(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.config.token.trim()}`,
      Accept: 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
    };
  }

  /**
   * Helper to convert UTF-8 string to Base64 (browser compatible including Unicode).
   */
  private stringToBase64(str: string): string {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /**
   * Helper to convert Base64 string to UTF-8.
   */
  private base64ToString(base64: string): string {
    const cleanBase64 = base64.replace(/\s/g, '');
    const binary = atob(cleanBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  /**
   * Test connection to GitHub API and repository.
   */
  public async testConnection(): Promise<{ success: boolean; message: string }> {
    if (!this.config.token || !this.config.username || !this.config.repo) {
      return { success: false, message: 'Missing GitHub Username, Repository, or Personal Access Token.' };
    }

    try {
      // 1. Verify User Token
      const userRes = await fetch('https://api.github.com/user', { headers: this.headers });
      if (!userRes.ok) {
        if (userRes.status === 401) {
          return { success: false, message: 'Invalid GitHub Personal Access Token.' };
        }
        return { success: false, message: `GitHub User Check Failed: ${userRes.statusText}` };
      }

      // 2. Verify Repository Access
      const repoRes = await fetch(
        `https://api.github.com/repos/${this.config.username}/${this.config.repo}`,
        { headers: this.headers }
      );

      if (!repoRes.ok) {
        if (repoRes.status === 404) {
          return {
            success: false,
            message: `Repository "${this.config.username}/${this.config.repo}" not found or token lacks access permission.`,
          };
        }
        return { success: false, message: `GitHub Repo Check Failed: ${repoRes.statusText}` };
      }

      return { success: true, message: `Successfully connected to repository ${this.config.username}/${this.config.repo}!` };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, message: `Network error connecting to GitHub API: ${msg}` };
    }
  }

  /**
   * Get file metadata (SHA and decoded content) if existing on GitHub branch.
   */
  public async getFile(path: string): Promise<GitHubFileMeta | null> {
    const url = `https://api.github.com/repos/${this.config.username}/${this.config.repo}/contents/${encodeURIComponent(path).replace(/%2F/g, '/')}?ref=${this.config.branch || 'main'}`;
    
    try {
      const res = await fetch(url, { headers: this.headers });
      if (res.status === 404) {
        return null; // File does not exist yet
      }
      if (!res.ok) {
        throw new Error(`Failed to fetch file ${path}: ${res.statusText}`);
      }
      const data = await res.json();
      const rawContent = data.content ? this.base64ToString(data.content) : '';
      return {
        sha: data.sha,
        content: rawContent,
      };
    } catch (err) {
      console.warn(`Error getting file ${path}:`, err);
      return null;
    }
  }

  /**
   * Put or Update file on GitHub repository. Skip commit if content is identical.
   */
  public async createOrUpdateFile(
    path: string,
    content: string,
    commitMessage: string
  ): Promise<{ sha: string; html_url?: string; updated: boolean }> {
    const existingFile = await this.getFile(path);

    // Duplicate check: If file exists and content is identical, skip new commit
    if (existingFile && existingFile.content.trim() === content.trim()) {
      return { sha: existingFile.sha, updated: false };
    }

    const url = `https://api.github.com/repos/${this.config.username}/${this.config.repo}/contents/${encodeURIComponent(path).replace(/%2F/g, '/')}`;
    const base64Content = this.stringToBase64(content);

    const body: Record<string, unknown> = {
      message: commitMessage,
      content: base64Content,
      branch: this.config.branch || 'main',
    };

    if (existingFile) {
      body.sha = existingFile.sha;
    }

    const res = await fetch(url, {
      method: 'PUT',
      headers: this.headers,
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(
        `GitHub API error (${res.status}): ${errorData.message || res.statusText}`
      );
    }

    const resData = await res.json();
    return {
      sha: resData.content?.sha || '',
      html_url: resData.content?.html_url || '',
      updated: true,
    };
  }

  /**
   * Sync complete LeetCode submission to GitHub repository.
   */
  public async syncSubmission(
    problem: ProblemDetails,
    aiExplanation?: AIExplanation,
    folderPrefix: string = 'LeetCode'
  ): Promise<{ solutionUrl?: string; stats: StatsData }> {
    const ext = getLanguageExtension(problem.language);
    const folderName = getProblemFolderName(problem.id, problem.title);
    
    // Path structure: LeetCode/Easy/0001_Two_Sum/
    const baseFolderPath = `${folderPrefix}/${problem.difficulty}/${folderName}`;
    const solutionPath = `${baseFolderPath}/solution.${ext}`;
    const problemReadmePath = `${baseFolderPath}/README.md`;
    const statsJsonPath = `stats.json`;
    const mainReadmePath = `README.md`;

    const commitMessage = `Solve LeetCode #${problem.id} - ${problem.title}`;

    // 1. Upload Solution File
    const solResult = await this.createOrUpdateFile(
      solutionPath,
      problem.code,
      commitMessage
    );

    // 2. Upload Problem README.md
    const problemReadmeContent = generateProblemReadme(problem, aiExplanation);
    await this.createOrUpdateFile(
      problemReadmePath,
      problemReadmeContent,
      `${commitMessage} [README]`
    );

    // 3. Check existing problem record in history to know if it's a new problem
    const history = await StorageService.getHistory();
    const isNewProblem = !history.some((h) => h.id === problem.id);

    // 4. Update Stats & root stats.json
    const currentStats = await StorageService.getStats();
    const updatedStats = calculateUpdatedStats(currentStats, problem, isNewProblem);

    await StorageService.saveStats(updatedStats);

    const record: SyncedProblemRecord = {
      id: problem.id,
      title: problem.title,
      difficulty: problem.difficulty,
      url: problem.url,
      language: problem.language,
      githubUrl: solResult.html_url || `https://github.com/${this.config.username}/${this.config.repo}/tree/${this.config.branch || 'main'}/${baseFolderPath}`,
      syncedAt: new Date().toISOString(),
    };
    const updatedHistory = await StorageService.recordSyncedProblem(record);

    // 5. Upload root stats.json
    const statsJsonContent = generateStatsJson(updatedStats);
    await this.createOrUpdateFile(
      statsJsonPath,
      statsJsonContent,
      `Update stats.json for LeetCode #${problem.id}`
    );

    // 6. Upload root README.md
    const mainReadmeContent = generateMainReadme(updatedStats, updatedHistory);
    await this.createOrUpdateFile(
      mainReadmePath,
      mainReadmeContent,
      `Update root README.md for LeetCode #${problem.id}`
    );

    return {
      solutionUrl: record.githubUrl,
      stats: updatedStats,
    };
  }
}
