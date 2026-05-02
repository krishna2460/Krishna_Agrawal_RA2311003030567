const { getOptimalTasks } = require('./api');

async function run() {
  try {
    // Replace 'YOUR_REAL_JWT_TOKEN_HERE' with actual token from evaluation service
    const realToken = 'YOUR_REAL_JWT_TOKEN_HERE';

    console.log("Fetching optimal tasks with real JWT token...");
    const result = await getOptimalTasks(realToken);
    console.log("Optimal tasks:");
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Error:", error);
  }
}

run();
