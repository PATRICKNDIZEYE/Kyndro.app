use axum::{extract::State, routing::post, Json, Router};
use serde::Deserialize;
use serde_json::{json, Value};

use crate::error::AppResult;
use crate::services::claude;
use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/tools/resume-doctor", post(resume_doctor))
        .route("/tools/cover-letter", post(cover_letter))
        .route("/tools/interview-prep", post(interview_prep))
}

#[derive(Deserialize)]
struct ResumeInput {
    resume_text: String,
    target_role: Option<String>,
}

#[derive(Deserialize)]
struct CoverLetterInput {
    resume_text: String,
    job_description: String,
}

#[derive(Deserialize)]
struct InterviewPrepInput {
    job_description: String,
    resume_text: Option<String>,
}

async fn resume_doctor(
    State(state): State<AppState>,
    Json(input): Json<ResumeInput>,
) -> AppResult<Json<Value>> {
    let analysis = claude::analyze_resume(
        &state.http_client,
        &state.config.anthropic_api_key,
        &input.resume_text,
        input.target_role.as_deref(),
    )
    .await?;

    Ok(Json(json!({ "analysis": analysis })))
}

async fn cover_letter(
    State(state): State<AppState>,
    Json(input): Json<CoverLetterInput>,
) -> AppResult<Json<Value>> {
    let letter = claude::generate_cover_letter(
        &state.http_client,
        &state.config.anthropic_api_key,
        &input.resume_text,
        &input.job_description,
    )
    .await?;

    Ok(Json(json!({ "cover_letter": letter })))
}

async fn interview_prep(
    State(state): State<AppState>,
    Json(input): Json<InterviewPrepInput>,
) -> AppResult<Json<Value>> {
    let prep = claude::generate_interview_prep(
        &state.http_client,
        &state.config.anthropic_api_key,
        &input.job_description,
        input.resume_text.as_deref(),
    )
    .await?;

    Ok(Json(json!({ "prep": prep })))
}
