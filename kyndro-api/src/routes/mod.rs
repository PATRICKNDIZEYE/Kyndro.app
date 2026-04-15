use axum::{middleware, Router};

pub mod auth;
pub mod applications;
pub mod billing;
pub mod dashboard;
pub mod jobs;
pub mod onboarding;
pub mod tools;
pub mod ws;

use crate::AppState;

pub fn router() -> Router<AppState> {
    let public = Router::new()
        .merge(auth::router())
        .merge(tools::router());

    let protected = Router::new()
        .merge(onboarding::router())
        .merge(jobs::router())
        .merge(applications::router())
        .merge(dashboard::router())
        .merge(billing::router())
        .merge(ws::router());

    Router::new()
        .merge(public)
        .merge(protected)
}
