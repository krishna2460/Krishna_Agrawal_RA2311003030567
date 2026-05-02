// Mock data for testing without JWT
const mockDepots = [
  {
    available_hours: 8,
    tasks: [
      { TaskID: "task1", Duration: 2, Impact: 10 },
      { TaskID: "task2", Duration: 3, Impact: 15 },
      { TaskID: "task3", Duration: 1, Impact: 8 },
      { TaskID: "task4", Duration: 4, Impact: 20 },
      { TaskID: "task5", Duration: 2, Impact: 12 }
    ]
  },
  {
    available_hours: 6,
    tasks: [
      { TaskID: "task6", Duration: 1, Impact: 5 },
      { TaskID: "task7", Duration: 2, Impact: 10 },
      { TaskID: "task8", Duration: 3, Impact: 18 },
      { TaskID: "task9", Duration: 1, Impact: 7 }
    ]
  }
];

const mockNotifications = [
  {
    ID: "mock1",
    Type: "Placement",
    Message: "Mock placement notification",
    Timestamp: "2026-05-02T10:00:00.000Z"
  },
  {
    ID: "mock2", 
    Type: "Result",
    Message: "Mock result notification",
    Timestamp: "2026-05-02T09:30:00.000Z"
  },
  {
    ID: "mock3",
    Type: "Event",
    Message: "Mock event notification", 
    Timestamp: "2026-05-02T08:00:00.000Z"
  }
];

module.exports = { mockDepots, mockNotifications };