const log4js = require('log4js');
const { AsyncLocalStorage } = require('async_hooks');
const config = require('#config/server');

const asyncStorage = new AsyncLocalStorage();
let configured = false;

const configure = () => {
    if (configured) {
        return;
    }
    log4js.configure({
        appenders: {
            out: {
                type: 'stdout',
                layout: {
                    type: 'pattern',
                    pattern: '%d [%p] %c %m',
                },
            },
        },
        categories: {
            default: {
                appenders: ['out'],
                level: config.log && config.log.level ? config.log.level : 'info',
            },
        },
    });
    configured = true;
};

const applyContext = (args) => {
    const store = asyncStorage.getStore();
    if (!store || !store.requestId) {
        return args;
    }
    const prefix = `[REQ: ${store.requestId}]`;
    if (!args.length) {
        return [prefix];
    }
    const updated = [...args];
    if (typeof updated[0] === 'string') {
        updated[0] = `${prefix} ${updated[0]}`;
    } else {
        updated.unshift(prefix);
    }
    return updated;
};

const patchLogger = (logger) => {
    const methods = ['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'mark'];
    methods.forEach((method) => {
        if (typeof logger[method] !== 'function') {
            return;
        }
        const original = logger[method].bind(logger);
        logger[method] = (...args) => original(...applyContext(args));
    });
    logger.__careflow_patched = true;
};

const createLogger = (name) => {
    configure();
    const logger = log4js.getLogger(name);
    if (config.log && config.log.level) {
        logger.level = config.log.level;
    }
    if (!logger.__careflow_patched) {
        patchLogger(logger);
    }
    return logger;
};

createLogger.runWithContext = (context, fn) => asyncStorage.run(context, fn);
createLogger.getContext = () => asyncStorage.getStore();

module.exports = createLogger;
