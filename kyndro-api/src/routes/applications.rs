use axum::{extract::{Path, Query, State}, routing::get, Extension, Json, Router};
use serde::Deserialize;
use serde_json::{json, Value};
use uuid::Uuid;

use crate::auth::middleware::AuthUser;
use crate::error::AppResult;
use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/applications", get(list_applications))
        .route("/applications/{id}", get(get_application))
}

#[derive(Deserialize)]
struct AppQuery {
    page: Option<i64>,
    limit: Option<i64>,
    status: Option<String>,
}

async fn list_applications(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Query(params): Query<AppQuery>,
) -> AppResult<Json<Value>> {
    let limit = params.limit.unwrap_or(20).min(100);
    let offset = (params.page.unwrap_or(1) - 1) * limit;

    let apps = sqlx::query_as::<_, (Uuid, Uuid, String, f64, String, Option<chrono::DateTime<chrono::Utc>>)>(
        "SELECT a.id, a.job_id, a.status, a.match_score, j.title || ' at ' || j.company, a.submitted_at
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE a.user_id = $1
         ORDER BY a.created_at DESC
         LIMIT $2 OFFSET $3"
    )
    .bind(auth_user.id)
    .bind(limit)
    .bind(offset)
    .fetch_all(&state.db)
    .await?;

    let results: Vec<Value> = apps.iter().map(|a| {
        json!({
            "id": a.0,
            "job_id": a.1,
            "status": a.2,
            "match_score": a.3,
            "job_title": a.4,
            "submitted_at": a.5,
        })
    }).collect();

    Ok(Json(json!({ "applications": results })))
}

async fn get_application(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> AppResult<Json<Value>> {
    let app = sqlx::query_as::<_, (Uuid, Uuid, String, f64, Option<String>, Option<String>, Option<chrono::DateTime<chrono::Utc>>)>(
        "SELECT a.id, a.job_id, a.status, a.match_score, a.cover_letter, a.tailored_resume_url, a.submitted_at
         FROM applications a
         WHERE a.id = $1 AND a.user_id = $2"
    )
    .bind(id)
    .bind(auth_user.id)
    .fetch_optional(&state.db)
    .await?
    .ok_or(crate::error::AppError::NotFound("Application not found".into()))?;

    Ok(Json(json!({
        "id": app.0,
        "job_id": app.1,
        "status": app.2,
        "match_score": app.3,
        "cover_letter": app.4,
        "tailored_resume_url": app.5,
        "submitted_at": app.6,
    })))
}
