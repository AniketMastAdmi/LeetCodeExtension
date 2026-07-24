import { LeetCodeExtractor } from '../services/leetcode';

let lastProcessedSubmissionId = '';

/**
 * Check DOM for Accepted submission verdict card and trigger payload extraction.
 */
async function checkForAcceptedSubmission() {
  const isAccepted =
    document.body.innerText.includes('Accepted') &&
    (document.querySelector('[data-e2e-locator="submission-result"]') ||
      document.querySelector('.text-sd-easy, .text-sd-medium, .text-sd-hard, [class*="result"]') ||
      document.querySelector('[data-cy="submission-result"]'));

  if (!isAccepted) return;

  const currentSlug = LeetCodeExtractor.getTitleSlug();
  const submissionKey = `${currentSlug}_${new Date().getMinutes()}`;

  if (lastProcessedSubmissionId === submissionKey) {
    return; // Prevent duplicate triggers for the same submission
  }

  lastProcessedSubmissionId = submissionKey;
  console.log('[LeetCode2GitHub] Accepted submission detected. Extracting details...');

  // Wait 1.5 seconds to ensure editor and metrics elements are fully populated
  setTimeout(async () => {
    try {
      const payload = await LeetCodeExtractor.extractCompletePayload();
      if (!payload || !payload.code) {
        console.warn('[LeetCode2GitHub] Failed to extract complete problem payload.');
        return;
      }

      console.log('[LeetCode2GitHub] Sending payload to background worker:', payload.title);
      chrome.runtime.sendMessage({
        type: 'SUBMISSION_ACCEPTED',
        payload,
      });
    } catch (err) {
      console.error('[LeetCode2GitHub] Error extracting submission payload:', err);
    }
  }, 1500);
}

/**
 * Initialize MutationObserver to detect solution submission status modal/toast.
 */
function initObserver() {
  const observer = new MutationObserver(() => {
    checkForAcceptedSubmission();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  console.log('[LeetCode2GitHub] Content script initialized & listening for submissions.');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initObserver);
} else {
  initObserver();
}
