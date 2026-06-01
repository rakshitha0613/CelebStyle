import { Router } from "express";

export const notificationsRouter = Router();

interface Notification {
  id: string;
  userId: string;
  type: "order" | "promotion" | "system" | "review" | "wishlist";
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

// Mock notifications storage
const notifications: Notification[] = [];

// Health/list endpoint for production checks
notificationsRouter.get("/", (_request, response) => {
  response.json({
    notifications,
    unreadCount: notifications.filter((notification) => !notification.read).length,
    totalCount: notifications.length,
  });
});

// Get unread count
notificationsRouter.get("/:userId/unread-count", (request, response) => {
  const { userId } = request.params;
  const count = notifications.filter(n => n.userId === userId && !n.read).length;
  response.json({ count });
});

// Get all notifications for a user
notificationsRouter.get("/:userId", (request, response) => {
  const { userId } = request.params;
  const { unreadOnly } = request.query;
  
  let userNotifications = notifications.filter(n => n.userId === userId);
  
  if (unreadOnly === "true") {
    userNotifications = userNotifications.filter(n => !n.read);
  }
  
  // Sort by newest first
  userNotifications.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  
  response.json({
    notifications: userNotifications,
    unreadCount: userNotifications.filter(n => !n.read).length,
    totalCount: userNotifications.length
  });
});

// Create a new notification
notificationsRouter.post("/", (request, response) => {
  const { userId, type, title, message, actionUrl } = request.body;
  
  if (!userId || !type || !title || !message) {
    return response.status(400).json({ 
      message: "Missing required fields" 
    });
  }
  
  const notification: Notification = {
    id: `notif_${Date.now()}`,
    userId,
    type,
    title,
    message,
    read: false,
    actionUrl,
    createdAt: new Date().toISOString(),
  };
  
  notifications.push(notification);
  response.status(201).json(notification);
});

// Mark notification as read
notificationsRouter.put("/:id/read", (request, response) => {
  const { id } = request.params;
  const notification = notifications.find(n => n.id === id);
  
  if (!notification) {
    return response.status(404).json({ message: "Notification not found" });
  }
  
  notification.read = true;
  response.json(notification);
});

// Mark all notifications as read for a user
notificationsRouter.put("/:userId/read-all", (request, response) => {
  const { userId } = request.params;
  
  notifications
    .filter(n => n.userId === userId)
    .forEach(n => n.read = true);
  
  response.json({ message: "All notifications marked as read" });
});

// Delete a notification
notificationsRouter.delete("/:id", (request, response) => {
  const { id } = request.params;
  const index = notifications.findIndex(n => n.id === id);
  
  if (index === -1) {
    return response.status(404).json({ message: "Notification not found" });
  }
  
  notifications.splice(index, 1);
  response.json({ message: "Notification deleted successfully" });
});
