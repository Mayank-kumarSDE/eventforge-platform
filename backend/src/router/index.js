import express from 'express';
import adminRouter from './admin.router.js';
import authRouter from './auth.router.js';
import dashboardRouter from './dashboard.router.js';
import eventRouter from './event.router.js';
import publicRouter from './public.router.js';

const v1Router = express.Router();

v1Router.use('/admin', adminRouter);
v1Router.use('/auth', authRouter);
v1Router.use('/dashboard', dashboardRouter);
v1Router.use('/events', eventRouter);
v1Router.use('/public', publicRouter);

export default v1Router;
