use sqlx::PgPool;
use uuid::Uuid;

/// Check if user has already applied to this company+role combo
pub async fn is_duplicate(pool: &PgPool, user_id: Uuid, company: &str, title: &str) -> bool {
    let result = sqlx::query_scalar::<_, i64>(
        "SELECT COUNT(*) FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE a.user_id = $1
         AND LOWER(j.company) = LOWER($2)
         AND LOWER(j.title) = LOWER($3)"
    )
    .bind(user_id)
    .bind(company)
    .bind(title)
    .fetch_one(pool)
    .await
    .unwrap_or(0);

    result > 0
}

/// Check if this exact job (by external ID + source) was already applied to
pub async fn is_job_duplicate(pool: &PgPool, user_id: Uuid, job_id: Uuid) -> bool {
    let result = sqlx::query_scalar::<_, i64>(
        "SELECT COUNT(*) FROM applications WHERE user_id = $1 AND job_id = $2"
    )
    .bind(user_id)
    .bind(job_id)
    .fetch_one(pool)
    .await
    .unwrap_or(0);

    result > 0
}
