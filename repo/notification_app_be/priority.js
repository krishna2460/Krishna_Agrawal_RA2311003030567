const axios = require('axios');
const localNotifications = require("./data");
const { log } = require('../logging_middleware/logger');

function getPriorityWeight(type) {
  if (type === "Placement") return 3;
  if (type === "Result") return 2;
  return 1;
}

function getPriorityNotifications(data, topN = 10) {
  return data
    .map(n => {
      const timeScore = new Date(n.Timestamp).getTime();
      return {
        ...n,
        priorityScore: getPriorityWeight(n.Type) * 1000000000000 + timeScore
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, topN);
}

async function runPriorityInbox() {
  let notificationsToProcess = [];
  try {
    log('Fetching notifications from API...', 'INFO');
    // Using a dummy token as it's assumed pre-authorised
    const response = await axios.get('http://20.207.122.201/evaluation-service/notifications', {
      headers: { 'Authorization': 'Bearer dummy_token_for_evaluation' },
      timeout: 5000
    });
    notificationsToProcess = response.data.notifications || response.data;
    log('Successfully fetched notifications from API.', 'INFO');
  } catch (error) {
    log(`API fetch failed: ${error.message}. Falling back to local data.`, 'WARN');
    notificationsToProcess = localNotifications;
  }

  const result = getPriorityNotifications(notificationsToProcess, 10);
  
  log("Top Priority Notifications: \n" + JSON.stringify(result, null, 2), 'INFO');
}

// RUN
if (require.main === module) {
  runPriorityInbox();
}

module.exports = { getPriorityNotifications, runPriorityInbox };