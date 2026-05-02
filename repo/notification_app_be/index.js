const express = require('express');
const axios = require('axios');
const { log, loggerMiddleware } = require('../logging_middleware/logger');
const { addNotification, getAllNotifications, getUnreadNotifications, getPlacementLast7Days } = require('./service');
const { getOptimalTasks } = require('../vehicle_maintenance_scheduler/api');
const { getPriorityNotifications } = require('./priority');

const app = express();
app.use(loggerMiddleware);
app.use(express.json());


app.post('/notify', (req, res) => {
  const { type, message } = req.body;
  if (!type || !message) {
    return res.status(400).json({ error: 'Type and message are required' });
  }
  const notification = addNotification(type, message);
  log(`Notification added: ${JSON.stringify(notification)}`, 'INFO');
  res.status(201).json(notification);
});

app.get('/notifications', (req, res) => {
  const notifs = getAllNotifications();
  res.json(notifs);
});


// Optimized query for unread notifications
app.get('/notifications/unread', (req, res) => {
  const unread = getUnreadNotifications();
  res.json(unread);
});




app.get('/notifications/placement-last7', (req, res) => {
  const placements = getPlacementLast7Days();
  res.json(placements);
});



app.get('/notifications/paginated', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const all = getAllNotifications();
  const start = (page - 1) * limit;
  const end = start + limit;
  const paginated = all.slice(start, end);
  res.json({ notifications: paginated, page, limit, total: all.length });
});


let cache = {};
app.get('/notifications/cached', (req, res) => {
  if (cache.notifications && Date.now() - cache.timestamp < 60000) { // 1 min cache
    return res.json(cache.notifications);
  }
  const notifs = getAllNotifications();
  cache = { notifications: notifs, timestamp: Date.now() };
  res.json(notifs);
});


async function sendNotification(notification) {
  // Simulate sending email, saving to DB, pushing to app
  await new Promise(resolve => setTimeout(resolve, 100)); // Simulate async operation
  log(`Notification sent: ${notification.Message}`, 'INFO');
}

app.post('/notify/scalable', async (req, res) => {
  const { type, message } = req.body;
  if (!type || !message) {
    return res.status(400).json({ error: 'Type and message are required' });
  }
  const notification = addNotification(type, message);
  // Queue system simulation with async worker
  setImmediate(async () => {
    try {
      await sendNotification(notification);
    } catch (error) {
      log('Failed to send notification, retrying...', 'ERROR');
      // Retry mechanism
      setTimeout(async () => {
        try {
          await sendNotification(notification);
        } catch (retryError) {
          log(`Retry failed: ${retryError.message}`, 'ERROR');
        }
      }, 1000);
    }
  });
  res.status(201).json(notification);
});

app.get('/priority', async (req, res) => {
  try {
    // Get real JWT token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authorization header with Bearer token required' });
    }

    const token = authHeader.split(' ')[1];
    log('Fetching Priority Notifications with real JWT...', 'INFO');

    let notificationsToProcess = [];
    try {
      const response = await axios.get('http://20.207.122.201/evaluation-service/notifications', {
        headers: { 'Authorization': `Bearer ${token}` },
        timeout: 5000
      });
      notificationsToProcess = response.data.notifications || response.data;
      log(`Fetched ${notificationsToProcess.length} notifications from external API`, 'INFO');
    } catch (apiError) {
      log(`External API failed: ${apiError.message}. Using mock data.`, 'WARN');
      // Fallback to mock data
      const { mockNotifications } = require('./mockData');
      notificationsToProcess = mockNotifications;
    }

    const topNotifications = getPriorityNotifications(notificationsToProcess, 10);
    log(`Returning ${topNotifications.length} priority notifications`, 'INFO');
    res.json(topNotifications);
  } catch (error) {
    log(`Priority endpoint error: ${error.message}`, 'ERROR');
    res.status(500).json({ error: 'Failed to fetch priority notifications' });
  }
});

// Vehicle Maintenance Scheduler integration
app.get('/vehicles/optimal', async (req, res) => {
  try {
    // Get real JWT token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authorization header with Bearer token required' });
    }

    const token = authHeader.split(' ')[1];
    log(`Fetching optimal tasks with JWT token...`, 'INFO');

    const result = await getOptimalTasks(token);
    res.json(result);
  } catch (error) {
    log(`Error in /vehicles/optimal: ${error.message}`, 'ERROR');
    res.status(500).json({ error: 'Failed to get optimal tasks' });
  }
});
  } catch (error) {
    log(`Error in /vehicles/optimal: ${error.message}`, 'ERROR');
    res.status(500).json({ error: 'Failed to get optimal tasks' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  log(`Affordmed Notification System running on port ${PORT}`, 'INFO');
  log('Sample run: POST /notify with {"type": "Placement", "message": "Test"}', 'INFO');
});