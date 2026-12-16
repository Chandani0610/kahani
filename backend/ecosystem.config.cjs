module.exports = {
  apps: [
    {
      name: "kahaniland-backend",
      script: "src/server.js",
      instances: "max",
      exec_mode: "cluster",
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "development",
        PORT: 5000,
        HOST: "0.0.0.0",
      },
      env_production: {
        NODE_ENV: "production",
        PORT: 5000,
        HOST: "127.0.0.1",
      },
    },
  ],
};
