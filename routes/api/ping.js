const express = require('express');
const rh = require('#core/response');
const logger = require('#logger')("routes/api3/process");
const router = express.Router();
let storage = require('#core/storage');
router.use(function (req, res, next) {
    logger.debug('routing ... ');
    next();
});

const addStorage = (version) => {
    if (!storage.version)
        storage.version = [];
    storage.version.push(version);
    // make sure version is unique
    storage.version = [...new Set(storage.version)];
}

router.post('/', [
], function (req, res) {
    const { version } = req.body;
    logger.debug('GET /ping');
    addStorage(version);
    res.json(rh.handleResponse({
        "status": "ok"
    }));
});
router.get('/', [
], function (req, res) {
    logger.debug('GET /ping');
    res.json(rh.handleResponse(storage.version));
});

module.exports = router;
