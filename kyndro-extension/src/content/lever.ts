import { humanDelay } from '../utils/pacing';

chrome.runtime.onMessage.addListener(async (message) => {
  if (message.type !== 'fill_and_submit') return;

  const { job, application } = message;

  try {
    await applyToLeverJob(job, application);
  } catch (error: any) {
    chrome.runtime.sendMessage({
      type: 'form_error',
      application_id: application.id,
      error: error.message,
    });
  }
});

async function applyToLeverJob(job: any, application: any) {
  await humanDelay(2000, 4000);

  // Click "Apply for this job" if not already on form
  const applyBtn = document.querySelector<HTMLAnchorElement>('a.postings-btn');
  if (applyBtn) {
    applyBtn.click();
    await humanDelay(2000, 3000);
  }

  // Lever forms use name attributes
  const fields: Record<string, string> = {
    'input[name="name"]': `${application.first_name || ''} ${application.last_name || ''}`.trim(),
    'input[name="email"]': application.email || '',
    'input[name="phone"]': application.phone || '',
    'input[name="org"]': application.current_company || '',
    'input[name="urls[LinkedIn]"]': application.linkedin_url || '',
    'input[name="urls[Portfolio]"]': application.portfolio_url || '',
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
  const resumeInput = document.querySelector<HTMLInputElement>('input[name="resume"]');
  // TODO: Handle file upload

  // Handle additional info / cover letter
  const additionalInfo = document.querySelector<HTMLTextAreaElement>('textarea[name="comments"]');
  if (additionalInfo && application.cover_letter) {
    additionalInfo.focus();
    additionalInfo.value = application.cover_letter;
    additionalInfo.dispatchEvent(new Event('input', { bubbles: true }));
    await humanDelay(500, 1000);
  }

  // Handle custom questions (Lever uses div.application-question)
  const customQuestions = document.querySelectorAll('.application-question');
  // TODO: Match and fill custom questions from form_answers

  // Submit
  await humanDelay(1000, 2000);
  const submitBtn = document.querySelector<HTMLButtonElement>(
    'button.postings-btn[type="submit"], button[data-qa="btn-submit"]'
  );

  if (submitBtn) {
    submitBtn.click();
    await humanDelay(2000, 3000);

    chrome.runtime.sendMessage({
      type: 'submission_complete',
      application_id: application.id,
      confirmation: 'Lever application submitted',
    });
  } else {
    throw new Error('Submit button not found on Lever form');
  }
}
