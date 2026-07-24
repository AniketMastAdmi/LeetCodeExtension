import { ExtensionMessage, ProblemDetails } from '../types';
import { StorageService } from '../services/storage';
import { GitHubService } from '../services/github';
import { AIService } from '../services/ai';
import { QueueManager } from '../services/queue';

const RETRY_ALARM_NAME = 'leetcode2github_retry_alarm';

/**
 * Display desktop notifications.
 */
function showNotification(id: string, title: string, message: string) {
  if (typeof chrome !== 'undefined' && chrome.notifications) {
    chrome.notifications.create(id, {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title,
      message,
      priority: 2,
    });
  }
}

/**
 * Handle new accepted problem submission.
 */
async function handleSubmissionAccepted(problem: ProblemDetails) {
  const settings = await StorageService.getSettings();

  if (!settings.autoSync) {
    console.log('[LeetCode2GitHub] Auto-sync is disabled in options.');
    return;
  }

  if (!settings.github.token || !settings.github.username || !settings.github.repo) {
    const errorMsg = 'GitHub PAT, username, or repository not configured.';
    await QueueManager.enqueue(problem, errorMsg);
    if (settings.notifications) {
      showNotification(
        `err_${problem.id}`,
        '❌ Upload Failed',
        `GitHub credentials missing. Enqueued Problem #${problem.id} for later retry.`
      );
    }
    return;
  }

  try {
    // 1. Generate AI explanation
    const aiExplanation = await AIService.generateExplanation(problem, settings.ai);

    // 2. Upload to GitHub
    const githubService = new GitHubService(settings.github);
    const syncResult = await githubService.syncSubmission(
      problem,
      aiExplanation,
      settings.repoFolder
    );

    if (settings.notifications) {
      showNotification(
        `success_${problem.id}`,
        '✔ Successfully Synced to GitHub',
        `LeetCode #${problem.id} - ${problem.title} pushed to ${settings.github.repo}`
      );
    }
    console.log('[LeetCode2GitHub] Sync completed successfully:', syncResult.solutionUrl);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error('[LeetCode2GitHub] Sync failed, enqueuing problem:', errorMsg);

    await QueueManager.enqueue(problem, errorMsg);

    if (settings.notifications) {
      showNotification(
        `err_${problem.id}`,
        '❌ Upload Failed - Queued Offline',
        `LeetCode #${problem.id} saved offline. Will retry automatically.`
      );
    }
  }
}

/**
 * Setup alarm for periodic background queue retries.
 */
function setupRetryAlarm() {
  if (typeof chrome !== 'undefined' && chrome.alarms) {
    chrome.alarms.create(RETRY_ALARM_NAME, {
      periodInMinutes: 5,
    });
  }
}

// Alarm listener
if (typeof chrome !== 'undefined' && chrome.alarms) {
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === RETRY_ALARM_NAME) {
      console.log('[LeetCode2GitHub] Background alarm triggered retry queue.');
      QueueManager.processQueue();
    }
  });
}

// Message Listener
chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender, sendResponse) => {
  (async () => {
    switch (message.type) {
      case 'SUBMISSION_ACCEPTED':
        await handleSubmissionAccepted(message.payload);
        sendResponse({ success: true });
        break;

      case 'SYNC_ALL':
      case 'RETRY_QUEUE':
        {
          const result = await QueueManager.processQueue();
          sendResponse(result);
        }
        break;

      case 'TEST_GITHUB_CONNECTION':
        {
          const service = new GitHubService(message.payload);
          const result = await service.testConnection();
          sendResponse(result);
        }
        break;

      case 'CLEAR_QUEUE':
        await StorageService.clearQueue();
        sendResponse({ success: true });
        break;

      case 'GET_SYNC_STATUS':
        {
          const settings = await StorageService.getSettings();
          const queue = await StorageService.getQueue();
          const stats = await StorageService.getStats();
          const isConfigured = !!(
            settings.github.token &&
            settings.github.username &&
            settings.github.repo
          );

          sendResponse({
            isConfigured,
            queueLength: queue.length,
            lastError: queue.length > 0 ? queue[queue.length - 1].lastError : undefined,
            stats,
          });
        }
        break;

      default:
        sendResponse({ success: false, error: 'Unknown message type' });
    }
  })();

  return true; // Keep response channel open for async response
});

// Extension installation or startup lifecycle
chrome.runtime.onInstalled.addListener(() => {
  console.log('[LeetCode2GitHub] Extension installed.');
  setupRetryAlarm();
});

chrome.runtime.onStartup.addListener(() => {
  setupRetryAlarm();
});
