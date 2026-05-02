const { v4: uuidv4 } = require('uuid');
const initialData = require('./data');

// In-memory storage for notifications
let notifications = [...initialData];

// Add a new notification
function addNotification(type, message) {
  const notification = {
    ID: uuidv4(),
    Type: type,
    Message: message,
    Timestamp: new Date().toISOString()
  };
  notifications.push(notification);
  return notification;
}

// Get all notifications
function getAllNotifications() {
  return notifications;
}

// Get unread notifications (assuming all are unread for simplicity)
function getUnreadNotifications() {
  return notifications;
}

// Get placement notifications from last 7 days
function getPlacementLast7Days() {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  return notifications.filter(n => n.Type === 'Placement' && new Date(n.Timestamp) > sevenDaysAgo);
}

module.exports = { addNotification, getAllNotifications, getUnreadNotifications, getPlacementLast7Days };