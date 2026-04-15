// Database utilities — pool is created in main.rs and shared via AppState.
// This module holds any shared query helpers.

use sqlx::PgPool;

/// Health check: verify database connection
pub async fn check_health(pool: &PgPool) -> bool {
    sqlx::query("SELECT 1")
        .execute(pool)
        .await
        .is_ok()
}
