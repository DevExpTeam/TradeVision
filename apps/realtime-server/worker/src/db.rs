// use sqlx::postgres::PgPool;
// use std::sync::Arc;
// use tokio::sync::RwLock;

// pub struct DatabaseClient {
//     pool: PgPool,
// }

// impl DatabaseClient {
//     async fn new(db_url: String) -> Arc<RwLock<Self>> {
//         let pool = PgPool::connect(db_url.as_str())
//             .await
//             .expect("Failed to connect to database");
//         Arc::new(RwLock::new(DatabaseClient { pool }))
//     }

//     async fn validate_session_token(&self, session_token: &str) -> bool {
//         // let result = sqlx::query!(
//         //     r#"
//         //     SELECT EXISTS(SELECT 1 FROM sessions WHERE session_token = $1)
//         //     "#,
//         //     session_token
//         // )
//         // .fetch_one(&self.pool)
//         // .await
//         // .expect("Failed to fetch session token");
//         // result.exists.unwrap()
//         true
//     }
// }
