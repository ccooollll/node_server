const express = require('express');
const rh = require('#core/response');
const logger = require('#logger')("routes/api3/process");
const router = express.Router();

router.use(function (req, res, next) {
    logger.debug('routing ... ');
    next();
});

router.get('/', [
], function (req, res) {
    logger.debug('GET /ping');
    res.json(rh.handleResponse({
        "status": "ok"
    }));
});

module.exports = router;
