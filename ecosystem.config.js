module.exports = {
  apps: [
    {
      name: "blupen",
      script: "index.js",
      env_development: {
        NODE_ENV: "development",
      },
      env_test: {
        NODE_ENV: "test",
      },
      env_production: {
        NODE_ENV: "production",
      },
    },
  ],
};