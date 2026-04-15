use axum::{extract::State, routing::post, Json, Router};
use serde_json::{json, Value};
use uuid::Uuid;

use crate::auth::{jwt, password};
use crate::error::{AppError, AppResult};
use crate::models::user::{CreateUser, LoginUser};
use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/auth/signup", post(signup))
        .route("/auth/login", post(login))
}

async fn signup(
    State(state): State<AppState>,
    Json(input): Json<CreateUser>,
) -> AppResult<Json<Value>> {
    let existing = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM users WHERE email = $1")
        .bind(&input.email)
        .fetch_one(&state.db)
        .await?;

    if existing > 0 {
        return Err(AppError::Conflict("Email already registered".into()));
    }

    let password_hash = password::hash_password(&input.password)?;
    let id = Uuid::new_v4();

    sqlx::query(
        "INSERT INTO users (id, email, password_hash, name, created_at, updated_at)
         VALUES ($1, $2, $3, $4, NOW(), NOW())"
    )
    .bind(id)
    .bind(&input.email)
    .bind(&password_hash)
    .bind(&input.name)
    .execute(&state.db)
    .await?;

    // Create free subscription
    sqlx::query(
        "INSERT INTO subscriptions (id, user_id, plan, daily_cap, is_active, created_at, updated_at)
         VALUES ($1, $2, 'free', 0, true, NOW(), NOW())"
    )
    .bind(Uuid::new_v4())
    .bind(id)
    .execute(&state.db)
    .await?;

    let token = jwt::create_token(id, &input.email, &state.config.jwt_secret)?;

    Ok(Json(json!({
        "token": token,
        "user": { "id": id, "email": input.email, "name": input.name }
    })))
}

async fn login(
    State(state): State<AppState>,
    Json(input): Json<LoginUser>,
) -> AppResult<Json<Value>> {
    let user = sqlx::query_as::<_, (Uuid, String, String, String)>(
        "SELECT id, email, password_hash, name FROM users WHERE email = $1"
    )
    .bind(&input.email)
    .fetch_optional(&state.db)
    .await?
    .ok_or(AppError::Unauthorized)?;

    let (id, email, hash, name) = user;

    if !password::verify_password(&input.password, &hash)? {
        return Err(AppError::Unauthorized);
    }

    let token = jwt::create_token(id, &email, &state.config.jwt_secret)?;

    Ok(Json(json!({
        "token": token,
        "user": { "id": id, "email": email, "name": name }
    })))
}
