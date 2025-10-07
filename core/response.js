const logger = require("#logger")("server/response");
const locale = require('#locale');

let statusCode = {
    _UNCLEAN: 400,
    _MISSING_PARAM: 400,
    _INVALID_REQUEST: 400,
    _INTERNAL: 500,
    _NOT_FOUND: 404,
    _MISSING_AUTH_TOKEN: 400,
    _ACCESS_DENIED: 401,
    _PERMISSION_DENIED: 403,
    _MESSAGE: 0,
    _MISSING_FILTER: 601,
    _PUBLISHED_PROJECT: 602,
    _DRAFT_PROJECT: 603,
    _INVALID_PROJECT: 604,
    _PERMISSION_UPDATE_OWN_ROLE: 605,
    _FILE_NOT_READY: 606,
    _FILE_ERROR: 607,
    _MISS_BUNDLE: 704,
    _FILE_COMPLETE: 608,
    _CONFLICT: 609,
    _INVALID_PROGRAM: 610,
};

let response = {};

let normalizeStatus = function(status) {
    if (typeof status !== 'object' || status === null) return status;
    logger.error('internal error:');
    logger.error(JSON.stringify(status));
    if (status.name) {
        logger.error(status.name);
        switch (status.name) {
            case 'SequelizeUniqueConstraintError':
                return '_INVALID_REQUEST';
            case 'CastError':
                return '_UNCLEAN';
            case 'Error':
                if (status.status) {
                    switch (status.status) {
                        case 404:
                            return '_NOT_FOUND';
                        default:
                            return '_INTERNAL';
                    }
                }
                return '_INTERNAL';
            default:
                return '_INTERNAL';
        }
    }
    return '_INTERNAL';
}

response.handleResponse = function (data, status, message) {
    if (typeof data !== 'object' || data === null) {
        data = {};
    }

    let code = false,
        msg = false;

    const normalizedStatus = normalizeStatus(status);
    if (status) {
        if (!message) {
            message = locale.ERROR[normalizedStatus];
        }
        if (typeof statusCode[status] !== 'undefined') {
            code = statusCode[status];
        } else if (typeof status === 'number') {
            code = status;
        } else {
            code = -1;
        }
    }

    if (message) {
        msg = message;
    }

    if (code !== false || msg !== false) {
        data.responseStatus = {
            code: code,
            message: msg,
        };
    }

    return data;
};

response.emptyResponse = function () {
    return response.handleResponse(false, false, false);
};

response.messageResponse = function (message) {
    return response.handleResponse(false, '_MESSAGE', message);
};

response.errorResponse = function (status, message) {
    logger.warn(status);
    logger.warn(message);
    if (typeof message == 'object' && message.message){
        status = message.message;
        message = false;
    }
    return response.handleResponse(false, status, message);
};

module.exports = response;
