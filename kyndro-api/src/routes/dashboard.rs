use axum::{extract::State, routing::get, Extension, Json, Router};
use serde_json::{json, Value};

use crate::auth::middleware::AuthUser;
use crate::error::AppResult;
use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/dashboard", get(dashboard))
}

async fn dashboard(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
) -> AppResult<Json<Value>> {
    let today_count = sqlx::query_scalar::<_, i64>(
        "SELECT COUNT(*) FROM applications
         WHERE user_id = $1 AND DATE(submitted_at) = CURRENT_DATE"
    )
    .bind(auth_user.id)
    .fetch_one(&state.db)
    .await?;

    let total_count = sqlx::query_scalar::<_, i64>(
        "SELECT COUNT(*) FROM applications WHERE user_id = $1"
    )
    .bind(auth_user.id)
    .fetch_one(&state.db)
    .await?;

    let interview_count = sqlx::query_scalar::<_, i64>(
        "SELECT COUNT(*) FROM applications
         WHERE user_id = $1 AND status = 'interview'"
    )
    .bind(auth_user.id)
    .fetch_one(&state.db)
    .await?;

    let response_count = sqlx::query_scalar::<_, i64>(
        "SELECT COUNT(*) FROM applications
         WHERE user_id = $1 AND status NOT IN ('discovered', 'qualified', 'generated', 'submitted')"
    )
    .bind(auth_user.id)
    .fetch_one(&state.db)
    .await?;

    let response_rate = if total_count > 0 {
        (response_count as f64 / total_count as f64) * 100.0
    } else {
        0.0
    };

    Ok(Json(json!({
        "today_applications": today_count,
        "total_applications": total_count,
        "interviews": interview_count,
        "response_rate": format!("{:.1}%", response_rate),
    })))
}
