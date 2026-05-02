// 0/1 Knapsack dynamic programming implementation
function knapsack(tasks, capacity) {
  const n = tasks.length;
  const dp = Array(n + 1).fill().map(() => Array(capacity + 1).fill(0));
  const selected = Array(n + 1).fill().map(() => Array(capacity + 1).fill(false));

  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      if (tasks[i - 1].Duration <= w) {
        if (dp[i - 1][w] < dp[i - 1][w - tasks[i - 1].Duration] + tasks[i - 1].Impact) {
          dp[i][w] = dp[i - 1][w - tasks[i - 1].Duration] + tasks[i - 1].Impact;
          selected[i][w] = true;
        } else {
          dp[i][w] = dp[i - 1][w];
        }
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  // Reconstruct the selected tasks
  let result = [];
  let w = capacity;
  for (let i = n; i > 0; i--) {
    if (selected[i][w]) {
      result.push(tasks[i - 1].TaskID);
      w -= tasks[i - 1].Duration;
    }
  }
  return result.reverse();
}

module.exports = { knapsack };