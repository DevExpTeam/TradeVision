use std::{collections::HashSet, sync::Arc};

use reqwest::Client;
use serde::Deserialize;
use tokio::sync::RwLock;

#[derive(Deserialize)]
struct FirebaseAuthResponse {
    users: Vec<UserInfo>,
}

#[derive(Deserialize, Clone)]
pub struct UserInfo {
    #[serde(rename = "localId")]
    pub id: String,
    pub email: String,
}

pub enum AuthenticationType {
    Admin,
    User(UserInfo),
}
pub enum AuthStatus {
    Authenticated(AuthenticationType),
    NotAuthenticated,
    NotWhitelisted,
}

pub struct AuthGuard {
    accounts_lookup_url: String,
    client: Client,
    admin_token: String,
    whitelist: Option<HashSet<String>>,
}

impl AuthGuard {
    pub fn new(
        api_key: String,
        admin_token: String,
        whitelist: Option<HashSet<String>>,
    ) -> Arc<RwLock<AuthGuard>> {
        let client = Client::new();

        Arc::new(RwLock::new(AuthGuard {
            accounts_lookup_url: format!(
                "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key={}",
                api_key
            ),
            client,
            admin_token,
            whitelist,
        }))
    }

    pub async fn validate_session_token(&self, session_token: &str) -> AuthStatus {
        let body = format!(r#"{{"idToken": "{session_token}"}}"#);
        let response = self
            .client
            .post(&self.accounts_lookup_url)
            .body(body)
            .send()
            .await;

        let result = match response {
            Ok(response) => match response.json::<FirebaseAuthResponse>().await {
                Ok(mut response) => response.users.pop(),
                Err(_e) => None,
            },
            Err(e) => {
                info!("Error: {:?}", e);
                None
            }
        };

        match result {
            Some(user) => {
                if self
                    .whitelist
                    .as_ref()
                    .and_then(|w| Some(!w.contains(&user.email)))
                    .unwrap_or(false)
                {
                    AuthStatus::NotWhitelisted
                } else {
                    AuthStatus::Authenticated(AuthenticationType::User(user))
                }
            }
            None => {
                if session_token == self.admin_token {
                    AuthStatus::Authenticated(AuthenticationType::Admin)
                } else {
                    if self.whitelist.is_some() {
                        AuthStatus::NotWhitelisted
                    } else {
                        AuthStatus::NotAuthenticated
                    }
                }
            }
        }
    }
}
