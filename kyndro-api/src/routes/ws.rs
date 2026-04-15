use axum::{
    extract::{ws::{Message, WebSocket, WebSocketUpgrade}, State},
    response::Response,
    routing::get,
    Router,
};
use futures_util::{SinkExt, StreamExt};

use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/ws", get(ws_handler))
}

async fn ws_handler(
    ws: WebSocketUpgrade,
    State(state): State<AppState>,
) -> Response {
    ws.on_upgrade(move |socket| handle_socket(socket, state))
}

async fn handle_socket(socket: WebSocket, state: AppState) {
    let (mut sender, mut receiver) = socket.split();

    // Send welcome message
    let _ = sender.send(Message::Text(
        serde_json::json!({ "type": "connected", "message": "Kyndro extension connected" }).to_string().into()
    )).await;

    // Listen for messages from extension
    while let Some(Ok(msg)) = receiver.next().await {
        match msg {
            Message::Text(text) => {
                tracing::debug!("Extension message: {}", text);

                // Parse message and handle:
                // - submission_complete: update application status
                // - captcha_detected: pause and notify user
                // - form_error: log and skip
                // - heartbeat: acknowledge

                let _ = sender.send(Message::Text(
                    serde_json::json!({ "type": "ack" }).to_string().into()
                )).await;
            }
            Message::Close(_) => break,
            _ => {}
        }
    }

    tracing::info!("Extension WebSocket disconnected");
}
