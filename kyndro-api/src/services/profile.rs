use anyhow::Result;
use serde::{Deserialize, Serialize};

use super::claude;

/// Extracted structured profile from resume text
#[derive(Debug, Serialize, Deserialize)]
pub struct ExtractedProfile {
    pub current_title: Option<String>,
    pub seniority: Option<String>,
    pub years_experience: Option<i32>,
    pub hard_skills: Vec<String>,
    pub domains: Vec<String>,
    pub education: Option<String>,
}

/// Extract structured profile from raw resume text using Claude
pub async fn extract_from_resume(
    client: &reqwest::Client,
    api_key: &str,
    resume_text: &str,
) -> Result<ExtractedProfile> {
    let system = "Extract a structured candidate profile from this resume. Return JSON with: current_title (string), seniority (one of: junior, mid, senior, staff, principal), years_experience (number), hard_skills (array of strings), domains (array like fintech/healthtech/devtools), education (string). Be precise, extract only what is stated.";

    let body = serde_json::json!({
        "model": "claude-sonnet-4-20250514",
        "max_tokens": 2048,
        "system": system,
        "messages": [{ "role": "user", "content": resume_text }]
    });

    let response = client
        .post("https://api.anthropic.com/v1/messages")
        .header("x-api-key", api_key)
        .header("anthropic-version", "2023-06-01")
        .json(&body)
        .send()
        .await?;

    let result: serde_json::Value = response.json().await?;
    let text = result["content"][0]["text"]
        .as_str()
        .unwrap_or("{}");

    let profile: ExtractedProfile = serde_json::from_str(text)
        .unwrap_or(ExtractedProfile {
            current_title: None,
            seniority: None,
            years_experience: None,
            hard_skills: vec![],
            domains: vec![],
            education: None,
        });

    Ok(profile)
}
