use std::time::Duration;
use sqlx::PgPool;
use tokio::time;

/// Process queued applications and send them to the browser extension via WebSocket
pub async fn run_applicator(pool: PgPool) {
    let mut interval = time::interval(Duration::from_secs(60)); // Every minute

    loop {
        interval.tick().await;

        // Find applications in "generated" status ready to submit
        let pending = sqlx::query_as::<_, (uuid::Uuid, uuid::Uuid, uuid::Uuid)>(
            "SELECT a.id, a.user_id, a.job_id FROM applications a
             WHERE a.status = 'generated'
             ORDER BY a.created_at ASC
             LIMIT 10"
        )
        .fetch_all(&pool)
        .await;

        match pending {
            Ok(apps) => {
                for (app_id, user_id, job_id) in apps {
                    tracing::info!(
                        "Queuing application {} for user {} job {}",
                        app_id, user_id, job_id
                    );
                    // TODO: Send to WebSocket connection for this user's extension
                    // The extension will handle the actual form filling and submission
                }
            }
            Err(e) => {
                tracing::error!("Applicator query error: {}", e);
            }
        }
    }
}
