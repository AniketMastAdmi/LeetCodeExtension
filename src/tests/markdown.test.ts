import { describe, it, expect } from 'vitest';
import {
  generateProblemReadme,
  generateMainReadme,
  generateStatsJson,
  calculateUpdatedStats,
} from '../utils/markdown';
import { ProblemDetails, StatsData } from '../types';

describe('Markdown and Stats Utilities', () => {
  const sampleProblem: ProblemDetails = {
    id: '1',
    title: 'Two Sum',
    titleSlug: 'two-sum',
    difficulty: 'Easy',
    url: 'https://leetcode.com/problems/two-sum/',
    description: 'Given an array of integers nums and an integer target...',
    tags: ['Array', 'Hash Table'],
    runtime: '35 ms',
    memory: '18 MB',
    language: 'Python',
    code: 'class Solution:\n    def twoSum(self, nums, target):\n        pass',
    timestamp: '2026-07-24T12:00:00.000Z',
  };

  it('should generate problem README with exact formatting', () => {
    const readme = generateProblemReadme(sampleProblem, {
      approach: 'Hash map for constant lookups.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
    });

    expect(readme).toContain('# 1. Two Sum');
    expect(readme).toContain('Difficulty: Easy');
    expect(readme).toContain('Language: Python');
    expect(readme).toContain('Runtime: 35 ms');
    expect(readme).toContain('Memory: 18 MB');
    expect(readme).toContain('https://leetcode.com/problems/two-sum/');
    expect(readme).toContain('Array\nHash Table');
    expect(readme).toContain('Hash map for constant lookups.');
    expect(readme).toContain('O(n)');
  });

  it('should generate root README correctly', () => {
    const stats: StatsData = {
      total: 1,
      easy: 1,
      medium: 0,
      hard: 0,
      languages: { Python: 1 },
    };

    const mainReadme = generateMainReadme(stats, [
      {
        id: '1',
        title: 'Two Sum',
        difficulty: 'Easy',
        url: 'https://leetcode.com/problems/two-sum/',
        language: 'Python',
        syncedAt: '2026-07-24T12:00:00.000Z',
      },
    ]);

    expect(mainReadme).toContain('# LeetCode Solutions');
    expect(mainReadme).toContain('Total Solved: 1');
    expect(mainReadme).toContain('Easy: 1');
    expect(mainReadme).toContain('Medium: 0');
    expect(mainReadme).toContain('Hard: 0');
    expect(mainReadme).toContain('Python');
    expect(mainReadme).toContain('| 1 | [Two Sum]');
  });

  it('should format stats.json properly', () => {
    const stats: StatsData = {
      total: 10,
      easy: 5,
      medium: 3,
      hard: 2,
      languages: { Python: 6, 'C++': 4 },
    };

    const jsonStr = generateStatsJson(stats);
    const parsed = JSON.parse(jsonStr);

    expect(parsed.total).toBe(10);
    expect(parsed.easy).toBe(5);
    expect(parsed.medium).toBe(3);
    expect(parsed.hard).toBe(2);
    expect(parsed.languages.Python).toBe(6);
  });

  it('should calculate updated stats accurately', () => {
    const initialStats: StatsData = {
      total: 5,
      easy: 3,
      medium: 2,
      hard: 0,
      languages: { Python: 5 },
    };

    const updated = calculateUpdatedStats(initialStats, sampleProblem, true);

    expect(updated.total).toBe(6);
    expect(updated.easy).toBe(4);
    expect(updated.medium).toBe(2);
    expect(updated.hard).toBe(0);
    expect(updated.languages.Python).toBe(6);
  });
});
