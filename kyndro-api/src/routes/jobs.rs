use axum::{extract::{Path, Query, State}, routing::get, Extension, Json, Router};
use serde::Deserialize;
use serde_json::{json, Value};
use uuid::Uuid;

use crate::auth::middleware::AuthUser;
use crate::error::AppResult;
use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/jobs", get(list_jobs))
        .route("/jobs/{id}", get(get_job))
}

#[derive(Deserialize)]
struct JobsQuery {
    page: Option<i64>,
    limit: Option<i64>,
}

async fn list_jobs(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Query(params): Query<JobsQuery>,
) -> AppResult<Json<Value>> {
    let limit = params.limit.unwrap_or(20).min(100);
    let offset = (params.page.unwrap_or(1) - 1) * limit;

    let jobs = sqlx::query_as::<_, (Uuid, String, String, Option<String>, String, bool, Option<i64>, Option<i64>)>(
        "SELECT j.id, j.title, j.company, j.location, j.source, j.is_remote, j.salary_min, j.salary_max
         FROM jobs j
         WHERE j.id NOT IN (SELECT job_id FROM applications WHERE user_id = $1)
         ORDER BY j.created_at DESC
         LIMIT $2 OFFSET $3"
    )
    .bind(auth_user.id)
    .bind(limit)
    .bind(offset)
    .fetch_all(&state.db)
    .await?;

    let results: Vec<Value> = jobs.iter().map(|j| {
        json!({
            "id": j.0,
            "title": j.1,
            "company": j.2,
            "location": j.3,
            "source": j.4,
            "is_remote": j.5,
            "salary_min": j.6,
            "salary_max": j.7,
        })
    }).collect();

    Ok(Json(json!({ "jobs": results })))
}

async fn get_job(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> AppResult<Json<Value>> {
    let job = sqlx::query_as::<_, (Uuid, String, String, Option<String>, String, String, bool, Option<i64>, Option<i64>, String)>(
        "SELECT id, title, company, location, description, source, is_remote, salary_min, salary_max, apply_url
         FROM jobs WHERE id = $1"
    )
    .bind(id)
    .fetch_optional(&state.db)
    .await?
    .ok_or(crate::error::AppError::NotFound("Job not found".into()))?;

    Ok(Json(json!({
        "id": job.0,
        "title": job.1,
        "company": job.2,
        "location": job.3,
        "description": job.4,
        "source": job.5,
        "is_remote": job.6,
        "salary_min": job.7,
        "salary_max": job.8,
        "apply_url": job.9,
    })))
}
