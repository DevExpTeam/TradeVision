/**
    gets an environment variable or panics if not set.
*/
#[macro_export]
macro_rules! env_var {
    ($var:expr) => {
        std::env::var($var).expect(&format!("env: {} not set.", $var))
    };
}
