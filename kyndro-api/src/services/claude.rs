use anyhow::Result;
use serde_json::{json, Value};

const CLAUDE_API_URL: &str = "https://api.anthropic.com/v1/messages";
const MODEL: &str = "claude-sonnet-4-20250514";

async fn call_claude(
    client: &reqwest::Client,
    api_key: &str,
    system: &str,
    user_message: &str,
) -> Result<String> {
    let body = json!({
        "model": MODEL,
        "max_tokens": 4096,
        "system": system,
        "messages": [
            { "role": "user", "content": user_message }
        ]
    });

    let response = client
        .post(CLAUDE_API_URL)
        .header("x-api-key", api_key)
        .header("anthropic-version", "2023-06-01")
        .header("content-type", "application/json")
        .json(&body)
        .send()
        .await?;

    let result: Value = response.json().await?;

    result["content"][0]["text"]
        .as_str()
        .map(|s| s.to_string())
        .ok_or_else(|| anyhow::anyhow!("No text in Claude response"))
}

pub async fn analyze_resume(
    client: &reqwest::Client,
    api_key: &str,
    resume_text: &str,
    target_role: Option<&str>,
) -> Result<Value> {
    let system = "You are an expert resume analyst. Analyze the resume and provide actionable feedback. Return JSON with: ats_score (0-100), role_alignment_score (0-100), missing_keywords (array), weak_bullets (array of {original, improved}), top_fixes (array of strings, max 5).";

    let prompt = match target_role {
        Some(role) => format!("Analyze this resume for the role: {}\n\nResume:\n{}", role, resume_text),
        None => format!("Analyze this resume:\n\n{}", resume_text),
    };

    let result = call_claude(client, api_key, system, &prompt).await?;
    let parsed: Value = serde_json::from_str(&result).unwrap_or(json!({ "raw": result }));
    Ok(parsed)
}

pub async fn generate_cover_letter(
    client: &reqwest::Client,
    api_key: &str,
    resume_text: &str,
    job_description: &str,
) -> Result<String> {
    let system = "You are an expert cover letter writer. Write a compelling, concise cover letter (3-4 paragraphs) that connects the candidate's experience to the job requirements. Be specific, not generic. Never fabricate experience.";

    let prompt = format!(
        "Write a cover letter for this job:\n\nJob Description:\n{}\n\nCandidate Resume:\n{}",
        job_description, resume_text
    );

    call_claude(client, api_key, system, &prompt).await
}

pub async fn generate_interview_prep(
    client: &reqwest::Client,
    api_key: &str,
    job_description: &str,
    resume_text: Option<&str>,
) -> Result<Value> {
    let system = "You are an expert interview coach. Generate interview preparation materials. Return JSON with: behavioral_questions (10 items), technical_questions (10 items), why_us_questions (3 items), screening_questions (3 items), talking_points (array of STAR-format suggestions based on resume if provided).";

    let prompt = match resume_text {
        Some(resume) => format!(
            "Generate interview prep for this job:\n\nJob Description:\n{}\n\nCandidate Resume:\n{}",
            job_description, resume
        ),
        None => format!("Generate interview prep for this job:\n\nJob Description:\n{}", job_description),
    };

    let result = call_claude(client, api_key, system, &prompt).await?;
    let parsed: Value = serde_json::from_str(&result).unwrap_or(json!({ "raw": result }));
    Ok(parsed)
}

pub async fn tailor_resume(
    client: &reqwest::Client,
    api_key: &str,
    resume_text: &str,
    job_description: &str,
) -> Result<Value> {
    let system = "You are an expert resume tailor. Given a resume and job description, produce a tailored version. You may reorder bullets, emphasize relevant experience, adjust the summary, and swap skill prominence. You must NEVER fabricate experience, skills, or credentials. Return JSON with: tailored_summary, tailored_bullets (array), emphasized_skills (array), changes_made (array of descriptions).";

    let prompt = format!(
        "Tailor this resume for the job:\n\nJob Description:\n{}\n\nResume:\n{}",
        job_description, resume_text
    );

    let result = call_claude(client, api_key, system, &prompt).await?;
    let parsed: Value = serde_json::from_str(&result).unwrap_or(json!({ "raw": result }));
    Ok(parsed)
}
