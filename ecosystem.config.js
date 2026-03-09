module.exports = {
  apps: [
    {
      name: "myapp",
      script: "server.js",

      instances: 3,
      exec_mode: "cluster",

      max_memory_restart: "200M",

      error_file: "./logs/err.log",
      out_file: "./logs/out.log",

      env: {
        NODE_ENV: "production"
      }
    }
  ]
};