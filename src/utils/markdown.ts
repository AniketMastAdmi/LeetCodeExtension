import { ProblemDetails, AIExplanation, StatsData, SyncedProblemRecord } from '../types';
import { getCanonicalLanguageName } from './language';

/**
 * Generate README.md content for individual problem folder.
 */
export function generateProblemReadme(
  problem: ProblemDetails,
  aiExplanation?: AIExplanation
): string {
  const canonicalLang = getCanonicalLanguageName(problem.language);
  const tagsList =
    problem.tags && problem.tags.length > 0
      ? problem.tags.map((t) => t.trim()).join('\n')
      : 'None';

  const approach =
    aiExplanation?.approach ||
    `This solution utilizes an optimal algorithmic approach in ${canonicalLang} to solve the problem by efficiently processing input boundaries and leveraging appropriate data structures.`;

  const timeComplexity = aiExplanation?.timeComplexity || 'O(N)';
  const spaceComplexity = aiExplanation?.spaceComplexity || 'O(1)';

  return `# ${problem.id}. ${problem.title}

Difficulty: ${problem.difficulty}
Language: ${canonicalLang}
Runtime: ${problem.runtime || 'N/A'}
Memory: ${problem.memory || 'N/A'}

Problem
${problem.url}

Tags
${tagsList}

## Approach
${approach}

## Time Complexity
${timeComplexity}

## Space Complexity
${spaceComplexity}
`;
}

/**
 * Generate main repository README.md content.
 */
export function generateMainReadme(
  stats: StatsData,
  history: SyncedProblemRecord[] = []
): string {
  const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
  const languagesList = Object.keys(stats.languages).length > 0
    ? Object.keys(stats.languages)
        .map((lang) => getCanonicalLanguageName(lang))
        .filter((v, i, a) => a.indexOf(v) === i)
        .join('\n')
    : 'None';

  const tableHeader = `\n## Solved Problems\n\n| # | Title | Difficulty | Language | Synced At |\n|---|---|---|---|---|\n`;
  let tableRows = '';

  if (history && history.length > 0) {
    tableRows = history
      .map((item) => {
        const link = item.githubUrl ? `[${item.title}](${item.githubUrl})` : `[${item.title}](${item.url})`;
        return `| ${item.id} | ${link} | ${item.difficulty} | ${getCanonicalLanguageName(item.language)} | ${item.syncedAt.substring(0, 10)} |`;
      })
      .join('\n');
  } else {
    tableRows = `| - | No problems synced yet | - | - | - |`;
  }

  return `# LeetCode Solutions

Total Solved: ${stats.total}
Easy: ${stats.easy}
Medium: ${stats.medium}
Hard: ${stats.hard}

Languages
${languagesList}

Last Updated
${dateStr}

${tableHeader}${tableRows}
`;
}

/**
 * Format stats.json string.
 */
export function generateStatsJson(stats: StatsData): string {
  const payload = {
    total: stats.total,
    easy: stats.easy,
    medium: stats.medium,
    hard: stats.hard,
    languages: stats.languages,
    lastUpdated: new Date().toISOString(),
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Calculate updated stats when a new problem is synced.
 */
export function calculateUpdatedStats(
  currentStats: StatsData,
  newProblem: ProblemDetails,
  isNewProblem: boolean
): StatsData {
  const canonicalLang = getCanonicalLanguageName(newProblem.language);
  const updatedLanguages = { ...currentStats.languages };
  updatedLanguages[canonicalLang] = (updatedLanguages[canonicalLang] || 0) + 1;

  let easy = currentStats.easy;
  let medium = currentStats.medium;
  let hard = currentStats.hard;
  let total = currentStats.total;

  if (isNewProblem) {
    total += 1;
    if (newProblem.difficulty === 'Easy') easy += 1;
    else if (newProblem.difficulty === 'Medium') medium += 1;
    else if (newProblem.difficulty === 'Hard') hard += 1;
  }

  return {
    total,
    easy,
    medium,
    hard,
    languages: updatedLanguages,
    lastSyncedProblem: {
      id: newProblem.id,
      title: newProblem.title,
      difficulty: newProblem.difficulty,
      url: newProblem.url,
      timestamp: new Date().toISOString(),
    },
    lastSyncedAt: new Date().toISOString(),
  };
}
