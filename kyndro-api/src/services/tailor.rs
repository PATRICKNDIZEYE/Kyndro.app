use anyhow::Result;
use serde_json::Value;

use super::claude;

/// Generate a tailored resume + cover letter for a specific job
pub async fn tailor_application(
    client: &reqwest::Client,
    api_key: &str,
    resume_text: &str,
    job_description: &str,
    job_title: &str,
    company: &str,
) -> Result<TailoredApplication> {
    // Tailor resume
    let tailored_resume = claude::tailor_resume(client, api_key, resume_text, job_description).await?;

    // Generate cover letter
    let cover_letter = claude::generate_cover_letter(client, api_key, resume_text, job_description).await?;

    Ok(TailoredApplication {
        tailored_resume,
        cover_letter,
        job_title: job_title.to_string(),
        company: company.to_string(),
    })
}

pub struct TailoredApplication {
    pub tailored_resume: Value,
    pub cover_letter: String,
    pub job_title: String,
    pub company: String,
}
