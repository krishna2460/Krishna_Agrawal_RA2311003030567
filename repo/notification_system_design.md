# Affordmed Notification System + Vehicle Scheduler Design Document

## Overview
This document outlines the design and implementation of the Affordmed Notification System and Vehicle Maintenance Scheduler backend. The system is built using Node.js with Express.js, providing RESTful APIs for notifications and vehicle scheduling optimization.

## Architecture
The project is modular with the following components:
- `logging_middleware`: Centralized logging for all requests
- `vehicle_maintenance_scheduler`: Handles depot fetching and task optimization using 0/1 Knapsack
- `notification_app_be`: Main server with notification APIs and advanced features

## PART 1: Vehicle Maintenance Scheduler

### Requirements
- Fetch depot data from external API: `GET http://20.207.122.201/evaluation-service/depots`
- Use JWT authorization in headers
- Each depot contains `available_hours` and `tasks` array with `TaskID`, `Duration`, `Impact`
- Implement 0/1 Knapsack DP to maximize Impact within time constraints
- Return optimal TaskIDs in specified format

### Implementation
- **scheduler.js**: Contains the `knapsack` function using dynamic programming
- **api.js**: Handles API calls and orchestrates optimization across all depots
- **formatter.js**: Formats output to match required structure
- **index.js**: Module entry point

### Algorithm Details
The 0/1 Knapsack problem is solved using DP where:
- `dp[i][w]` represents maximum impact using first i items with weight w
- Time complexity: O(n * capacity)
- Space complexity: O(n * capacity)

## PART 2: Notification System Backend

### APIs
- `POST /notify`: Accepts `{type, message}`, stores notification with auto-generated ID and timestamp
- `GET /notifications`: Returns all stored notifications

### Data Model
```json
{
  "ID": "uuid-string",
  "Type": "Placement | Event | Result",
  "Message": "string",
  "Timestamp": "ISO datetime string"
}
```

### Implementation
- In-memory storage for simplicity (production would use database)
- UUID generation for unique IDs
- Timestamp in ISO format

## STAGE 3: DB Optimization

### Optimized Queries
- **Unread notifications**: Filter by `read` status (simulated as all notifications)
- **Placement last 7 days**: Filter by type and date range

### Indexing Strategy
For a relational database:
- Primary key on `ID`
- Index on `(type, timestamp)` for efficient filtering and sorting
- Index on `read` status if implemented
- Avoid over-indexing to prevent write performance degradation

### SQL Queries
```sql
-- Unread notifications
SELECT * FROM notifications WHERE read = false ORDER BY timestamp DESC;

-- Placement notifications in last 7 days
SELECT * FROM notifications
WHERE type = 'Placement'
AND timestamp > NOW() - INTERVAL '7 days'
ORDER BY timestamp DESC;
```

## STAGE 4: Performance

### Pagination
- Implemented on `/notifications/paginated` endpoint
- Query parameters: `page` and `limit`
- Returns paginated results with metadata

### Caching
- Simple in-memory cache with 1-minute TTL
- `/notifications/cached` endpoint
- Prevents DB overload for frequently accessed data
- In production, use Redis for distributed caching

## Stage 5

### Shortcomings of Original Implementation
The original pseudocode executes `send_email`, `save_to_db`, and `push_to_app` synchronously. If `send_email` fails midway (e.g., at student 200 out of 50,000), the loop halts or errors out. Students after 200 won't get emails, and the notification isn't saved to the DB for those 200 students who failed, making recovery impossible. This synchronous design is slow and unreliable for large-scale operations.

### Should DB saving and email sending happen together?
No, they should not happen simultaneously. 
**Why?** Saving to the Database should happen *first* and synchronously to ensure the notification state is persisted reliably. Sending emails is a slow, I/O bound network operation prone to failures (rate limits, timeouts). By separating them, if the email dispatch fails, we still have the record in our DB and can easily retry later using a background worker.

### Redesign & Revised Pseudocode
To make it reliable and fast, we should save the notification to the database immediately and push the `student_ids` to an asynchronous Message Queue (like Redis, RabbitMQ, or Kafka). Background workers will consume the queue, process emails, and handle retries independently without blocking the main application thread.

```python
function notify_all_improved(student_ids: array, message: string):
    # 1. Save to Database FIRST for persistence and to track status
    notification_id = save_notification_to_db(message, status="PENDING")
    
    # 2. Push tasks to Message Queue for asynchronous processing
    for student_id in student_ids:
        push_to_queue("email_queue", { student_id, message, notification_id })
        push_to_queue("app_push_queue", { student_id, message, notification_id })
        
    return "Notification process started"

# Background Worker Process (Runs asynchronously)
function process_email_queue(task):
    try:
        send_email(task.student_id, task.message)
        update_db_status(task.student_id, task.notification_id, "DELIVERED")
    except EmailDeliveryError as e:
        if task.retry_count < MAX_RETRIES:
            task.retry_count += 1
            push_to_queue("email_queue_delayed", task) # Exponential backoff
        else:
            update_db_status(task.student_id, task.notification_id, "FAILED")
```

## Stage 6

### Approach
To retrieve the top 10 notifications based on priority and recency:
1. We fetch the notifications using the `GET /evaluation-service/notifications` API.
2. We iterate through the data to calculate a `priorityScore` for each notification based on its `Type` (Placement > Result > Event) and its `Timestamp`.
3. The formula gives significant weight to the category (e.g., multiply category weight by a large constant) and adds the timestamp (milliseconds) to handle recency as a secondary sorting factor.

### Efficiently Maintaining Top 10
When new notifications continuously arrive, sorting the entire dataset of size `N` every time is inefficient `O(N log N)`. 
To maintain the top 10 efficiently, we should use a **Min-Heap** of size `K=10`. 
As each new notification arrives, we compute its score:
- If the heap has less than 10 elements, we insert the notification `O(log K)`.
- If the new notification's score is greater than the smallest score in the heap (the root), we remove the root and insert the new notification `O(log K)`.
This reduces the time complexity to maintain the top 10 to `O(log K)` per incoming notification, which is essentially `O(1)` since `K=10`.

## Logging
- Centralized logging middleware logs all requests
- Format: `timestamp - method url`
- Used across all modules for consistency

## Security Considerations
- JWT token validation for external API calls
- Input validation on all endpoints
- CORS configuration (not implemented but recommended)

## Scalability Considerations
- Horizontal scaling with load balancer
- Database connection pooling
- Caching layer for hot data
- Queue system for async processing

## Testing
- Unit tests for knapsack algorithm
- Integration tests for APIs
- Load testing for performance endpoints

## Deployment
- Containerize with Docker
- Use PM2 for process management
- Environment variables for configuration
- Health check endpoints

## Future Enhancements
- Real database integration (PostgreSQL/MongoDB)
- WebSocket for real-time notifications
- Advanced caching with Redis
- Message queue with RabbitMQ
- Monitoring with Prometheus/Grafana