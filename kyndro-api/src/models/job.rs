use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, PartialEq)]
#[sqlx(type_name = "job_source", rename_all = "lowercase")]
pub enum JobSource {
    LinkedIn,
    Greenhouse,
    Lever,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::Type, PartialEq)]
#[sqlx(type_name = "apply_method", rename_all = "snake_case")]
pub enum ApplyMethod {
    EasyApply,
    FullAts,
    DirectUrl,
}

/// Normalized job listing from any source
#[derive(Debug, FromRow, Serialize)]
pub struct Job {
    pub id: Uuid,
    pub external_id: String,           // ID from the source platform
    pub source: String,
    pub apply_method: String,

    // Job details
    pub title: String,
    pub company: String,
    pub location: Option<String>,
    pub description: String,
    pub salary_min: Option<i64>,
    pub salary_max: Option<i64>,
    pub is_remote: bool,
    pub requires_sponsorship: Option<bool>,

    // Application info
    pub apply_url: String,
    pub posted_at: Option<DateTime<Utc>>,

    pub created_at: DateTime<Utc>,
}

/// Match score breakdown — decomposable, not a vague LLM number
#[derive(Debug, Serialize, Deserialize)]
pub struct MatchScore {
    pub total: f64,                    // Weighted sum, 0.0 - 1.0
    pub title_similarity: f64,
    pub seniority_match: f64,
    pub required_skills_overlap: f64,
    pub preferred_skills_overlap: f64,
    pub domain_relevance: f64,
    pub location_fit: f64,
    pub compensation_fit: f64,
    pub experience_sufficiency: f64,
}
