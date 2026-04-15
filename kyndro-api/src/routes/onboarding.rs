use axum::{extract::State, routing::post, Extension, Json, Router};
use serde_json::{json, Value};
use uuid::Uuid;

use crate::auth::middleware::AuthUser;
use crate::error::AppResult;
use crate::models::candidate::OnboardingInput;
use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/onboard", post(onboard))
}

async fn onboard(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
    Json(input): Json<OnboardingInput>,
) -> AppResult<Json<Value>> {
    let id = Uuid::new_v4();

    sqlx::query(
        "INSERT INTO candidates (
            id, user_id, target_titles, target_locations,
            salary_floor, open_to_remote, needs_sponsorship,
            excluded_companies, excluded_industries,
            daily_cap, is_active, match_threshold,
            linkedin_url, created_at, updated_at
        ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, true, 0.6, $11, NOW(), NOW()
        )
        ON CONFLICT (user_id) DO UPDATE SET
            target_titles = EXCLUDED.target_titles,
            target_locations = EXCLUDED.target_locations,
            salary_floor = EXCLUDED.salary_floor,
            open_to_remote = EXCLUDED.open_to_remote,
            needs_sponsorship = EXCLUDED.needs_sponsorship,
            excluded_companies = EXCLUDED.excluded_companies,
            excluded_industries = EXCLUDED.excluded_industries,
            daily_cap = EXCLUDED.daily_cap,
            linkedin_url = EXCLUDED.linkedin_url,
            updated_at = NOW()"
    )
    .bind(id)
    .bind(auth_user.id)
    .bind(&input.target_titles)
    .bind(&input.target_locations)
    .bind(input.salary_floor)
    .bind(input.open_to_remote)
    .bind(input.needs_sponsorship)
    .bind(&input.excluded_companies.unwrap_or_default())
    .bind(&input.excluded_industries.unwrap_or_default())
    .bind(input.daily_cap.unwrap_or(50))
    .bind(&input.linkedin_url)
    .execute(&state.db)
    .await?;

    Ok(Json(json!({ "status": "onboarded", "candidate_id": id })))
}
