import { humanDelay, randomBetween } from '../utils/pacing';

// Listen for fill_and_submit messages from background
chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.type !== 'fill_and_submit') return;

  const { job, application } = message;

  try {
    await applyToLinkedInJob(job, application);
  } catch (error: any) {
    chrome.runtime.sendMessage({
      type: 'form_error',
      application_id: application.id,
      error: error.message,
    });
  }
});

async function applyToLinkedInJob(job: any, application: any) {
  // Wait for page to load
  await humanDelay(2000, 4000);

  // Find and click Easy Apply button
  const easyApplyBtn = document.querySelector<HTMLButtonElement>(
    'button.jobs-apply-button, button[aria-label*="Easy Apply"]'
  );

  if (!easyApplyBtn) {
    throw new Error('Easy Apply button not found');
  }

  easyApplyBtn.click();
  await humanDelay(1500, 3000);

  // Handle multi-step modal
  let hasNextStep = true;
  while (hasNextStep) {
    // Check for CAPTCHA
    if (document.querySelector('[class*="captcha"], [id*="captcha"]')) {
      chrome.runtime.sendMessage({
        type: 'captcha_detected',
        application_id: application.id,
      });
      return;
    }

    // Fill visible form fields
    await fillFormFields(application);
    await humanDelay(1000, 2000);

    // Look for Next or Submit button
    const submitBtn = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Submit application"], button[aria-label="Review"]'
    );
    const nextBtn = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Continue to next step"]'
    );

    if (submitBtn) {
      submitBtn.click();
      hasNextStep = false;
      await humanDelay(2000, 3000);

      // Confirm submission
      chrome.runtime.sendMessage({
        type: 'submission_complete',
        application_id: application.id,
        confirmation: 'LinkedIn Easy Apply submitted',
      });
    } else if (nextBtn) {
      nextBtn.click();
      await humanDelay(1500, 2500);
    } else {
      // Check for dismiss/close
      const dismissBtn = document.querySelector<HTMLButtonElement>(
        'button[aria-label="Dismiss"]'
      );
      if (dismissBtn) {
        throw new Error('Application modal closed unexpectedly');
      }
      hasNextStep = false;
    }
  }
}

async function fillFormFields(application: any) {
  // Fill text inputs
  const inputs = document.querySelectorAll<HTMLInputElement>(
    '.jobs-easy-apply-modal input[type="text"], .jobs-easy-apply-modal input[type="email"], .jobs-easy-apply-modal input[type="tel"]'
  );

  for (const input of inputs) {
    const label = input.getAttribute('aria-label')?.toLowerCase() || '';

    if (label.includes('phone') && application.phone) {
      await typeHuman(input, application.phone);
    }
    // Add more field mappings as needed
  }

  // Fill textareas (cover letter, additional info)
  const textareas = document.querySelectorAll<HTMLTextAreaElement>(
    '.jobs-easy-apply-modal textarea'
  );

  for (const textarea of textareas) {
    const label = textarea.getAttribute('aria-label')?.toLowerCase() || '';

    if (application.cover_letter && (label.includes('cover') || label.includes('additional'))) {
      await typeHuman(textarea, application.cover_letter);
    }
  }

  // Handle file upload (resume)
  const fileInput = document.querySelector<HTMLInputElement>(
    '.jobs-easy-apply-modal input[type="file"]'
  );
  // Resume upload handled via stored resume — skip if already uploaded

  // Handle dropdowns and radio buttons
  const selects = document.querySelectorAll<HTMLSelectElement>(
    '.jobs-easy-apply-modal select'
  );

  for (const select of selects) {
    // Use form_answers from application to fill
    if (application.form_answers) {
      // Match question to answer
    }
  }
}

async function typeHuman(element: HTMLInputElement | HTMLTextAreaElement, text: string) {
  element.focus();
  element.value = '';

  // Type character by character with random delays
  for (const char of text) {
    element.value += char;
    element.dispatchEvent(new Event('input', { bubbles: true }));
    await humanDelay(30, 80);
  }

  element.dispatchEvent(new Event('change', { bubbles: true }));
}
