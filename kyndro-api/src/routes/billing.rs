use axum::{extract::State, routing::post, Extension, Json, Router};
use serde_json::{json, Value};

use crate::auth::middleware::AuthUser;
use crate::error::AppResult;
use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/billing/checkout", post(create_checkout))
        .route("/billing/portal", post(create_portal))
}

async fn create_checkout(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
) -> AppResult<Json<Value>> {
    // TODO: Create Stripe Checkout session
    // For now, return placeholder
    Ok(Json(json!({
        "checkout_url": "https://checkout.stripe.com/placeholder",
        "message": "Stripe integration pending"
    })))
}

async fn create_portal(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
) -> AppResult<Json<Value>> {
    // TODO: Create Stripe Customer Portal session
    Ok(Json(json!({
        "portal_url": "https://billing.stripe.com/placeholder",
        "message": "Stripe integration pending"
    })))
}
