import { ProblemDetails, QueueItem } from '../../types';
import { StorageService } from '../storage';
import { GitHubService } from '../github';
import { AIService } from '../ai';

export class QueueManager {
  /**
   * Enqueue a failed submission for later processing.
   */
  public static async enqueue(problem: ProblemDetails, lastError: string): Promise<QueueItem[]> {
    const queue = await StorageService.getQueue();
    const existingIndex = queue.findIndex((item) => item.problem.id === problem.id && item.problem.language === problem.language);

    let updatedQueue: QueueItem[];
    if (existingIndex >= 0) {
      updatedQueue = [...queue];
      updatedQueue[existingIndex] = {
        ...updatedQueue[existingIndex],
        problem,
        attempts: updatedQueue[existingIndex].attempts + 1,
        lastError,
      };
    } else {
      const newItem: QueueItem = {
        id: `${problem.id}_${Date.now()}`,
        problem,
        attempts: 1,
        lastError,
        createdAt: new Date().toISOString(),
      };
      updatedQueue = [...queue, newItem];
    }

    await StorageService.saveQueue(updatedQueue);
    return updatedQueue;
  }

  /**
   * Remove item from queue by ID.
   */
  public static async dequeue(id: string): Promise<QueueItem[]> {
    const queue = await StorageService.getQueue();
    const updated = queue.filter((item) => item.id !== id);
    await StorageService.saveQueue(updated);
    return updated;
  }

  /**
   * Process all queued submissions.
   */
  public static async processQueue(): Promise<{ processed: number; failed: number; errors: string[] }> {
    const queue = await StorageService.getQueue();
    if (queue.length === 0) {
      return { processed: 0, failed: 0, errors: [] };
    }

    const settings = await StorageService.getSettings();
    if (!settings.github.token || !settings.github.username || !settings.github.repo) {
      return {
        processed: 0,
        failed: queue.length,
        errors: ['GitHub credentials not configured in extension Options.'],
      };
    }

    const githubService = new GitHubService(settings.github);
    let processed = 0;
    let failed = 0;
    const errors: string[] = [];

    const remainingQueue: QueueItem[] = [];

    for (const item of queue) {
      try {
        const aiExplanation = await AIService.generateExplanation(item.problem, settings.ai);
        await githubService.syncSubmission(item.problem, aiExplanation, settings.repoFolder);
        processed += 1;
      } catch (err: unknown) {
        failed += 1;
        const errorMsg = err instanceof Error ? err.message : String(err);
        errors.push(`Problem #${item.problem.id}: ${errorMsg}`);
        
        remainingQueue.push({
          ...item,
          attempts: item.attempts + 1,
          lastError: errorMsg,
        });
      }
    }

    await StorageService.saveQueue(remainingQueue);
    return { processed, failed, errors };
  }
}
