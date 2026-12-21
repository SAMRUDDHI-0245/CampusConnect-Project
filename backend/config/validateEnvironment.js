const REQUIRED_ENV_VARS = ["MONGODB_URI", "JWT_SECRET"];

const validateEnvironment = (env = process.env) => {
    const missing = REQUIRED_ENV_VARS.filter((name) => !env[name]);

    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
    }
};

module.exports = validateEnvironment;
