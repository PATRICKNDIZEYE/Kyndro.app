use anyhow::Result;
use serde_json::json;

/// Send daily recap email via Resend API
pub async fn send_daily_recap(
    client: &reqwest::Client,
    resend_api_key: &str,
    to_email: &str,
    user_name: &str,
    applications_today: i64,
    total_applications: i64,
    interviews: i64,
    response_rate: f64,
) -> Result<()> {
    let html = format!(
        r#"
        <h2>Your Kyndro Daily Recap</h2>
        <p>Hi {},</p>
        <p>Here's what happened today:</p>
        <ul>
            <li><strong>{}</strong> applications submitted today</li>
            <li><strong>{}</strong> total applications</li>
            <li><strong>{}</strong> interview invites</li>
            <li><strong>{:.1}%</strong> response rate</li>
        </ul>
        <p><a href="https://kyndro.app/dashboard">View Dashboard →</a></p>
        "#,
        user_name, applications_today, total_applications, interviews, response_rate
    );

    let body = json!({
        "from": "Kyndro <noreply@kyndro.app>",
        "to": [to_email],
        "subject": format!("📊 {} applications sent today | Kyndro Recap", applications_today),
        "html": html,
    });

    client
        .post("https://api.resend.com/emails")
        .header("Authorization", format!("Bearer {}", resend_api_key))
        .json(&body)
        .send()
        .await?;

    Ok(())
}
