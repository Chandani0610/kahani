const mysql = require("mysql2");
const env = require("./env");

const poolConfig = {
    host: env.DB.host || "127.0.0.1",
    port: env.DB.port || 3306,
    user: env.DB.user,
    password: env.DB.password,
    database: env.DB.name,
    waitForConnections: true,
    connectionLimit: env.DB.connectionLimit || 10,
    queueLimit: 0,
    multipleStatements: true,
    connectTimeout: 20000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    charset: "utf8mb4",
    ...(env.DB.ssl ? { ssl: env.DB.ssl } : {}),
};

const db = mysql.createPool(poolConfig);

// Connection state tracking
db.isConnected = false;

// Callbacks to safely execute once the database is reachable (never re-executed on reconnect)
const onConnectCallbacks = [];
let hasTriggeredOnConnect = false;

db.onConnect = function (cb) {
    if (typeof cb !== "function") return;
    if (db.isConnected && !hasTriggeredOnConnect) {
        hasTriggeredOnConnect = true;
        try {
            cb();
        } catch (err) {
            console.warn("⚠️ onConnect hook execution warning:", err.message);
        }
    } else if (!hasTriggeredOnConnect) {
        onConnectCallbacks.push(cb);
    }
};

const triggerOnConnect = () => {
    if (hasTriggeredOnConnect) return;
    hasTriggeredOnConnect = true;
    while (onConnectCallbacks.length > 0) {
        const cb = onConnectCallbacks.shift();
        try {
            cb();
        } catch (err) {
            console.warn("⚠️ onConnect hook execution warning:", err.message);
        }
    }
};

if (process.env.NODE_ENV !== "test") {
    let initialRetriesLeft = 3;
    let isReconnecting = false;

    const checkConnection = (delay = 2000) => {
        db.getConnection((err, connection) => {
            if (err) {
                db.isConnected = false;
                const errCode = err.code || "UNKNOWN_ERROR";
                const errMsg = err.message || "Connection failed";

                if (initialRetriesLeft > 0) {
                    console.warn(`⚠️ Database connection attempt failed (${errCode}). Retrying in ${delay / 1000}s... (${initialRetriesLeft} retries left)`);
                    initialRetriesLeft--;
                    setTimeout(() => checkConnection(Math.min(delay * 1.5, 10000)), delay);
                } else {
                    console.error("\n❌ Database Connection Error:", errMsg);
                    console.error(`👉 Target Database: ${env.DB.name} on ${poolConfig.host}:${poolConfig.port}`);
                    console.error(`👉 User: ${poolConfig.user}\n`);

                    // Continue background retry without crashing the process or creating duplicate pools
                    if (!isReconnecting) {
                        isReconnecting = true;
                        const backgroundRetryInterval = setInterval(() => {
                            db.getConnection((retryErr, retryConn) => {
                                if (!retryErr) {
                                    clearInterval(backgroundRetryInterval);
                                    isReconnecting = false;
                                    db.isConnected = true;
                                    console.log(`✅ MySQL Pool Reconnected to ${env.DB.name} on ${poolConfig.host}:${poolConfig.port}`);
                                    triggerOnConnect();
                                    retryConn.release();
                                }
                            });
                        }, 5000);
                        backgroundRetryInterval.unref();
                    }
                }
            } else {
                const wasConnected = db.isConnected;
                db.isConnected = true;
                initialRetriesLeft = 3;
                if (!wasConnected) {
                    console.log(`✅ MySQL Pool Connected to ${env.DB.name} on ${poolConfig.host}:${poolConfig.port}`);
                    triggerOnConnect();
                }
                connection.release();
            }
        });
    };

    checkConnection();
}

module.exports = db;
