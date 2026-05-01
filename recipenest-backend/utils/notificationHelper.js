const Notification = require('../models/Notification');

// Creates a notification without interrupting the parent flow.
const createNotification = async ({ recipient, type, message, relatedId = null }) => {
  try {
    await Notification.create({ recipient, type, message, relatedId });
  } catch (error) {
    console.error('Notification creation failed:', error.message);
  }
};

module.exports = { createNotification };
