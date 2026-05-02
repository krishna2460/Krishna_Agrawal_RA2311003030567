const axios = require('axios');
const { knapsack } = require('./scheduler');
const { formatVehicles } = require('./formatter');
const { log } = require('../logging_middleware/logger');
const { mockDepots, mockVehicles } = require('./mock_data');

// Fetch depots from the API
async function fetchDepots(token) {
  try {
    const response = await axios.get('http://20.207.122.201/evaluation-service/depots', {
      headers: { 'Authorization': `Bearer ${token}` },
      timeout: 5000
    });
    return response.data;
  } catch (error) {
    log(`Failed to fetch depots: ${error.message}. Falling back to mock data.`, 'WARN');
    return mockDepots;
  }
}

// Fetch vehicles from the API
async function fetchVehicles(token) {
  try {
    const response = await axios.get('http://20.207.122.201/evaluation-service/vehicles', {
      headers: { 'Authorization': `Bearer ${token}` },
      timeout: 5000
    });
    return response.data.vehicles || response.data;
  } catch (error) {
    log(`Failed to fetch vehicles: ${error.message}. Falling back to mock data.`, 'WARN');
    return mockVehicles.vehicles;
  }
}

// Get optimal tasks for all depots
async function getOptimalTasks(token = null) {
  log('Starting optimal task calculation...', 'INFO');

  if (!token) {
    log('No token provided, using mock data', 'WARN');
  }

  const depots = await fetchDepots(token);
  const vehicles = await fetchVehicles(token);
  
  // Calculate total mechanic hours budget from all depots
  const totalBudget = depots.reduce((acc, depot) => acc + (depot.MechanicHours || 0), 0);
  log(`Total Mechanic Hours Budget: ${totalBudget}`, 'INFO');
  
  // The tasks are provided in the vehicles response
  // We need to pass them to the knapsack algorithm
  const tasks = vehicles.map(v => ({
    TaskID: v.TaskID,
    Duration: v.Duration,
    Impact: v.Impact
  }));
  
  log(`Total Vehicles/Tasks to process: ${tasks.length}`, 'INFO');
  
  const optimalTasks = knapsack(tasks, totalBudget);
  log(`Found ${optimalTasks.length} optimal tasks to maximize impact.`, 'INFO');
  
  return formatVehicles(optimalTasks);
}

module.exports = { getOptimalTasks };