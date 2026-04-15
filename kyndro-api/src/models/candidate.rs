use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

/// Structured candidate profile extracted from resume + LinkedIn.
/// This is the source of truth — not the raw resume.
#[derive(Debug, FromRow, Serialize, Deserialize)]
pub struct Candidate {
    pub id: Uuid,
    pub user_id: Uuid,

    // Core identity
    pub current_title: Option<String>,
    pub seniority: Option<String>,       // junior, mid, senior, staff, principal
    pub years_experience: Option<i32>,

    // Skills and domains
    pub hard_skills: Vec<String>,        // ["rust", "typescript", "postgresql"]
    pub domains: Vec<String>,            // ["fintech", "healthtech", "devtools"]

    // Target preferences
    pub target_titles: Vec<String>,      // ["Senior Backend Engineer", "Staff SWE"]
    pub target_locations: Vec<String>,   // ["remote", "San Francisco", "New York"]
    pub salary_floor: Option<i64>,       // Minimum acceptable annual comp
    pub open_to_remote: bool,

    // Constraints
    pub needs_sponsorship: bool,
    pub excluded_companies: Vec<String>,
    pub excluded_industries: Vec<String>,

    // Automation settings
    pub daily_cap: i32,                  // Default 50
    pub is_active: bool,                 // Autopilot on/off
    pub match_threshold: f64,            // Default 0.6 (60%)

    // Raw data references
    pub resume_url: Option<String>,      // Stored resume PDF path
    pub linkedin_url: Option<String>,

    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct OnboardingInput {
    pub linkedin_url: Option<String>,
    pub target_titles: Vec<String>,
    pub target_locations: Vec<String>,
    pub salary_floor: Option<i64>,
    pub open_to_remote: bool,
    pub needs_sponsorship: bool,
    pub excluded_companies: Option<Vec<String>>,
    pub excluded_industries: Option<Vec<String>>,
    pub daily_cap: Option<i32>,
}
