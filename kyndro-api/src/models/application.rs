use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, PartialEq)]
#[sqlx(type_name = "app_status", rename_all = "snake_case")]
pub enum ApplicationStatus {
    Discovered,
    Qualified,
    Generated,
    Submitted,
    Viewed,
    Rejected,
    Interview,
    Offer,
    Withdrawn,
}

/// A submitted (or pending) job application
#[derive(Debug, FromRow, Serialize)]
pub struct Application {
    pub id: Uuid,
    pub user_id: Uuid,
    pub job_id: Uuid,

    pub status: String,
    pub match_score: f64,

    // Generated materials
    pub tailored_resume_url: Option<String>,
    pub cover_letter: Option<String>,
    pub form_answers: Option<serde_json::Value>, // JSON of Q&A pairs

    // Tracking
    pub submitted_at: Option<DateTime<Utc>>,
    pub response_at: Option<DateTime<Utc>>,
    pub interview_at: Option<DateTime<Utc>>,
    pub platform_confirmation: Option<String>,

    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}
