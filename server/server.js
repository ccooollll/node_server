const config = require("#config/server");
const loggerFactory = require("#logger");
const logger = loggerFactory("server/server");
const express = require('express');
const fs = require("fs");
const https = require("https");
const http = require("http");
const rh = require('#core/response');
const compression = require('compression');
const { runWithContext } = loggerFactory;

const TEN_KB = 10 * 1024;
const DEFAULT_BODY_LIMIT = '1mb';

const validateServerConfig = () => {
    if (!config.server || typeof config.server !== 'object') {
        throw new Error('Invalid server configuration.');
    }
    const { host, port, secure } = config.server;
    if (typeof host !== 'string' || host.length === 0) {
        throw new Error('Server host must be a non-empty string.');
    }
    if (typeof port !== 'number' || Number.isNaN(port)) {
        throw new Error('Server port must be a number.');
    }
    if (typeof secure !== 'boolean') {
        throw new Error('Server secure flag must be boolean.');
    }
    if (secure) {
        const keyPath = __dirname + '/ssl/chatnels.key';
        const certPath = __dirname + '/ssl/chatnels.crt';
        if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
            throw new Error('Secure server enabled but SSL credentials are missing.');
        }
    }
};

const createServer = (app) => {
    validateServerConfig();
    const PORT = config.server.port;
    const HOST = config.server.host;
    let server;

    if (config.server.secure) {
        const privateKey = fs.readFileSync(__dirname + '/ssl/chatnels.key', 'utf8');
        const certificate = fs.readFileSync(__dirname + '/ssl/chatnels.crt', 'utf8');
        //openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365

        const credential = {
            key: privateKey,
            cert: certificate,
            passphrase: 'careflow'
        };
        server = https.createServer(credential, app);
        logger.debug(`HTTPS secure`);
    } else {
        server = http.createServer(app);
        logger.debug(`HTTP public`);
    }
    logger.debug(`Running on ${HOST}:${PORT}`);
    server.listen(PORT, HOST);

    return server;
};

const setupApp = (app) => {

    const route = typeof config.route == 'undefined' ? '/timeline' : config.route;

    // CORS
    app.use((req, res, next) => {
        res.header('Access-Control-Allow-Origin', '*');
        res.header('Access-Control-Allow-Methods', 'PUT, GET, POST, DELETE, PATCH, PUT, OPTIONS');
        res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, x-metabase-session, x-session-token, x-bundle-uuid');
        next();
    });

    // Parse application/json and application/x-www-form-urlencoded
    app.use(express.json({ limit: DEFAULT_BODY_LIMIT }));
    app.use(express.urlencoded({ extended: true, limit: DEFAULT_BODY_LIMIT }));

    app.use(function(req, res, next) {
        req.call_id = requestIndex();
        runWithContext({ requestId: req.call_id }, () => {
            req.remote_ip = req.get('x-forwarded-for') ? req.get('x-forwarded-for') : req.ip;
            logger.info(`calling from : ${req.remote_ip}`);
            logger.info(`${req.method}: ${req.originalUrl}`);
            if (req.body && Object.keys(req.body).length) {
                const redacted = { ...req.body };
                ['password', 'token', 'accessToken', 'authorization'].forEach((key) => {
                    if (typeof redacted[key] !== 'undefined') {
                        redacted[key] = '[REDACTED]';
                    }
                });
                logger.debug('body: ', redacted);
            }
            next();
        });
    });

    app.use(compression({
        level: 6,
        threshold: TEN_KB
    }));

    app.use(route + '/v1', require('#routes/api'));

    app.use((req, res, next) => {
        let err = new Error('Not Found');
        err.status = 404;
        next(err);
    });

    app.use((err, req, res, next) => {
        logger.error(err.message);
        logger.error(err.stack);
        res.status(err.status || 200).json(rh.errorResponse(err));
    });
};

const requestIndex = (function() {
    let index = 0;
    return function() {
        return ++index;
    }
})();
const startServer = () => {
    const app = express();
    const server = createServer(app);

    setupApp(app);

    return {
        app,
        server
    };
};

module.exports = {
    startServer,
};
