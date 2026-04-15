import { humanDelay } from '../utils/pacing';

chrome.runtime.onMessage.addListener(async (message) => {
  if (message.type !== 'fill_and_submit') return;

  const { job, application } = message;

  try {
    await applyToGreenhouseJob(job, application);
  } catch (error: any) {
    chrome.runtime.sendMessage({
      type: 'form_error',
      application_id: application.id,
      error: error.message,
    });
  }
});

async function applyToGreenhouseJob(job: any, application: any) {
  await humanDelay(2000, 4000);

  // Greenhouse forms have standard field IDs
  const fields: Record<string, string> = {
    '#first_name': application.first_name || '',
    '#last_name': application.last_name || '',
    '#email': application.email || '',
    '#phone': application.phone || '',
  };

  for (const [selector, value] of Object.entries(fields)) {
    const input = document.querySelector<HTMLInputElement>(selector);
    if (input && value) {
      input.focus();
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      await humanDelay(200, 500);
    }
  }

  // Handle resume upload
  const resumeInput = document.querySelector<HTMLInputElement>('input[type="file"][name*="resume"]');
  if (resumeInput && application.resume_blob) {
    // TODO: Handle file upload from blob
  }

  // Fill cover letter textarea
  const coverLetterField = document.querySelector<HTMLTextAreaElement>(
    'textarea[name*="cover_letter"], #cover_letter'
  );
  if (coverLetterField && application.cover_letter) {
    coverLetterField.focus();
    coverLetterField.value = application.cover_letter;
    coverLetterField.dispatchEvent(new Event('input', { bubbles: true }));
    await humanDelay(500, 1000);
  }

  // Handle custom questions
  if (application.form_answers) {
    const customFields = document.querySelectorAll<HTMLElement>('.field');
    for (const field of customFields) {
      const label = field.querySelector('label')?.textContent?.trim().toLowerCase() || '';
      // Match with form_answers and fill
      for (const [question, answer] of Object.entries(application.form_answers as Record<string, string>)) {
        if (label.includes(question.toLowerCase().slice(0, 20))) {
          const input = field.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea, select');
          if (input) {
            input.focus();
            if (input instanceof HTMLSelectElement) {
              // Handle select
            } else {
              input.value = answer;
              input.dispatchEvent(new Event('input', { bubbles: true }));
            }
            await humanDelay(200, 500);
          }
        }
      }
    }
  }

  // Submit
  await humanDelay(1000, 2000);
  const submitBtn = document.querySelector<HTMLButtonElement>(
    'button[type="submit"], input[type="submit"]'
  );

  if (submitBtn) {
    submitBtn.click();
    await humanDelay(2000, 3000);

    chrome.runtime.sendMessage({
      type: 'submission_complete',
      application_id: application.id,
      confirmation: 'Greenhouse application submitted',
    });
  } else {
    throw new Error('Submit button not found on Greenhouse form');
  }
}
