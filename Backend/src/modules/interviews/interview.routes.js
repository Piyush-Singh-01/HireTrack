import express from 'express';
import startInterview from './startInterview.js';
import endInterview from './endInterview.js';
import getInterviewStatus from './getInterviewStatus.js';
import getAllInterviews from './getAllInterviews.js';
import getMeetingLink from './getMeetingLink.js';
import protect from "../../common/middleware/auth.js";
import { allAccess } from "../../common/middleware/role.js";

const router = express.Router();

// Start an interview for a candidate
router.post('/interview/start',protect, allAccess, startInterview);

//  End an ongoing interview
router.post('/interview/end',protect, allAccess, endInterview);

//  Get interview status for a specific candidate
router.get('/interview/status/:applicantId',protect, allAccess, getInterviewStatus);

// Get all interviews with filtering
router.get('/interview/all',protect, allAccess, getAllInterviews);

// Get meeting link by applicantId or scheduleId
router.get('/interview/meeting-link',protect, allAccess, getMeetingLink);

export default router;

