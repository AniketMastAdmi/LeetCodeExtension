export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface ProblemDetails {
  id: string; // e.g. "1" or "0001"
  title: string; // e.g. "Two Sum"
  titleSlug: string; // e.g. "two-sum"
  difficulty: Difficulty;
  url: string;
  description: string;
  tags: string[];
  runtime: string; // e.g. "35 ms"
  memory: string; // e.g. "18 MB"
  language: string; // e.g. "Python", "C++", "Java", "TypeScript", etc.
  code: string;
  timestamp: string;
}

export interface AIExplanation {
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export interface GitHubConfig {
  username: string;
  repo: string;
  branch: string;
  token: string;
}

export interface AISettings {
  provider: 'openai' | 'gemini';
  apiKey: string;
  enabled: boolean;
}

export interface UserSettings {
  github: GitHubConfig;
  ai: AISettings;
  autoSync: boolean;
  notifications: boolean;
  theme: 'light' | 'dark' | 'system';
  repoFolder: string; // e.g. "LeetCode"
}

export interface StatsData {
  total: number;
  easy: number;
  medium: number;
  hard: number;
  languages: Record<string, number>;
  lastSyncedProblem?: {
    id: string;
    title: string;
    difficulty: Difficulty;
    url: string;
    timestamp: string;
  };
  lastSyncedAt?: string;
}

export interface QueueItem {
  id: string;
  problem: ProblemDetails;
  attempts: number;
  lastError: string;
  createdAt: string;
}

export interface SyncedProblemRecord {
  id: string;
  title: string;
  difficulty: Difficulty;
  url: string;
  language: string;
  githubUrl?: string;
  syncedAt: string;
}

export type ExtensionMessage =
  | { type: 'SUBMISSION_ACCEPTED'; payload: ProblemDetails }
  | { type: 'SYNC_ALL' }
  | { type: 'RETRY_QUEUE' }
  | { type: 'TEST_GITHUB_CONNECTION'; payload: GitHubConfig }
  | { type: 'TEST_AI_KEY'; payload: AISettings }
  | { type: 'GET_SYNC_STATUS' }
  | { type: 'CLEAR_QUEUE' };

export interface SyncStatusResponse {
  isConfigured: boolean;
  queueLength: number;
  lastError?: string;
  stats: StatsData;
}
