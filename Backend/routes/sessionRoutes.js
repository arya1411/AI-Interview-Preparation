const express = require('express');
const {createSession, checkSessionCapacity, getSessionById, getMySession, deleteSession, completeSession} = require('../controllers/sessionController');

const {protect} = require("../middlewares/authMiddleware");
const { sessionCreationLimiter, checkSessionCreationLimit } = require('../middlewares/rateLimiters');



const router = express.Router();



router.post('/create', protect, sessionCreationLimiter, createSession);
router.get('/capacity', protect, checkSessionCreationLimit, checkSessionCapacity);
router.get('/my-sessions', protect , getMySession);
router.put('/complete/:id', protect, completeSession);
router.get('/:id' , protect, getSessionById);
router.delete('/:id' , protect , deleteSession);


module.exports = router;
