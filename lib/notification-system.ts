import type { Report, AIAnalysis } from "./types"
import { getAssignedDepartment } from "./departments"

export interface NotificationPreferences {
  email: boolean
  sms: boolean
  inApp: boolean
  urgencyLevels: ("low" | "medium" | "high")[]
  categories: string[]
}

export interface Notification {
  id: string
  type: "new_report" | "status_update" | "high_priority" | "system_alert"
  title: string
  message: string
  reportId?: string
  urgency: "low" | "medium" | "high"
  department: string
  timestamp: Date
  read: boolean
  actions?: Array<{ label: string; action: string }>
}

export interface NotificationChannel {
  send(notification: Notification, recipients: string[]): Promise<boolean>
}

// Mock notification storage
const mockNotifications: Notification[] = []
const mockPreferences: Record<string, NotificationPreferences> = {
  security: {
    email: true,
    sms: true,
    inApp: true,
    urgencyLevels: ["medium", "high"],
    categories: ["security", "emergency", "suspicious-activity"],
  },
  facilities: {
    email: true,
    sms: false,
    inApp: true,
    urgencyLevels: ["high"],
    categories: ["safety-hazard", "maintenance"],
  },
  administration: {
    email: true,
    sms: true,
    inApp: true,
    urgencyLevels: ["high"],
    categories: ["harassment", "emergency"],
  },
}

class EmailNotificationChannel implements NotificationChannel {
  async send(notification: Notification, recipients: string[]): Promise<boolean> {
    // Mock email sending
    console.log(`[EMAIL] Sending to ${recipients.join(", ")}:`)
    console.log(`[EMAIL] Subject: ${notification.title}`)
    console.log(`[EMAIL] Body: ${notification.message}`)

    // Simulate email delivery delay
    await new Promise((resolve) => setTimeout(resolve, 100))
    return true
  }
}

class SMSNotificationChannel implements NotificationChannel {
  async send(notification: Notification, recipients: string[]): Promise<boolean> {
    // Mock SMS sending
    console.log(`[SMS] Sending to ${recipients.join(", ")}:`)
    console.log(`[SMS] ${notification.title}: ${notification.message}`)

    // Simulate SMS delivery delay
    await new Promise((resolve) => setTimeout(resolve, 50))
    return true
  }
}

class InAppNotificationChannel implements NotificationChannel {
  async send(notification: Notification, recipients: string[]): Promise<boolean> {
    // Store in-app notification
    mockNotifications.unshift(notification)
    console.log(`[IN-APP] Notification stored for ${recipients.join(", ")}`)

    // Trigger real-time update (in production, this would use WebSockets or Server-Sent Events)
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("newNotification", { detail: notification }))
    }

    return true
  }
}

class NotificationService {
  private emailChannel = new EmailNotificationChannel()
  private smsChannel = new SMSNotificationChannel()
  private inAppChannel = new InAppNotificationChannel()

  generateNotificationId(): string {
    return `NOTIF-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  async sendNewReportNotification(report: Report, aiAnalysis: AIAnalysis): Promise<void> {
    const department = getAssignedDepartment(report.category, report.urgency)
    const preferences = mockPreferences[department.id]

    if (!preferences) return

    // Check if this urgency level should trigger notifications
    if (!preferences.urgencyLevels.includes(report.urgency)) return

    // Check if this category should trigger notifications
    if (!preferences.categories.includes(report.category)) return

    const notification: Notification = {
      id: this.generateNotificationId(),
      type: "new_report",
      title: `New ${report.urgency.toUpperCase()} Priority Report`,
      message: `Report ${report.id} assigned to ${department.name}. Location: ${report.location}. AI Risk Level: ${aiAnalysis.riskLevel}`,
      reportId: report.id,
      urgency: report.urgency,
      department: department.id,
      timestamp: new Date(),
      read: false,
      actions: [
        { label: "View Report", action: `view_report_${report.id}` },
        { label: "Assign Agent", action: `assign_agent_${report.id}` },
      ],
    }

    const recipients = [department.email]

    // Send through enabled channels
    const promises: Promise<boolean>[] = []

    if (preferences.email) {
      promises.push(this.emailChannel.send(notification, recipients))
    }

    if (preferences.sms && report.urgency === "high") {
      promises.push(this.smsChannel.send(notification, [department.phone || ""]))
    }

    if (preferences.inApp) {
      promises.push(this.inAppChannel.send(notification, [department.id]))
    }

    await Promise.all(promises)
  }

  async sendStatusUpdateNotification(report: Report, oldStatus: string, newStatus: string): Promise<void> {
    const department = getAssignedDepartment(report.category, report.urgency)

    const notification: Notification = {
      id: this.generateNotificationId(),
      type: "status_update",
      title: `Report Status Updated`,
      message: `Report ${report.id} status changed from ${oldStatus} to ${newStatus}`,
      reportId: report.id,
      urgency: "low",
      department: department.id,
      timestamp: new Date(),
      read: false,
    }

    // Always send status updates via in-app notifications
    await this.inAppChannel.send(notification, [department.id])
  }

  async sendHighPriorityAlert(report: Report, aiAnalysis: AIAnalysis): Promise<void> {
    // Send to all departments for high-priority emergencies
    const allDepartments = ["security", "facilities", "administration"]

    const notification: Notification = {
      id: this.generateNotificationId(),
      type: "high_priority",
      title: "🚨 HIGH PRIORITY ALERT",
      message: `URGENT: ${report.description.substring(0, 100)}... Location: ${report.location}. AI Risk: ${aiAnalysis.riskLevel}`,
      reportId: report.id,
      urgency: "high",
      department: "all",
      timestamp: new Date(),
      read: false,
      actions: [
        { label: "Respond Now", action: `emergency_response_${report.id}` },
        { label: "View Details", action: `view_report_${report.id}` },
      ],
    }

    // Send to all channels for high-priority alerts
    const promises: Promise<boolean>[] = []

    for (const deptId of allDepartments) {
      const dept = getAssignedDepartment(report.category, report.urgency)
      promises.push(this.emailChannel.send(notification, [dept.email]))
      promises.push(this.smsChannel.send(notification, [dept.phone || ""]))
      promises.push(this.inAppChannel.send(notification, [deptId]))
    }

    await Promise.all(promises)
  }

  async sendSystemAlert(title: string, message: string, urgency: "low" | "medium" | "high" = "medium"): Promise<void> {
    const notification: Notification = {
      id: this.generateNotificationId(),
      type: "system_alert",
      title,
      message,
      urgency,
      department: "system",
      timestamp: new Date(),
      read: false,
    }

    // Send system alerts to all departments
    await this.inAppChannel.send(notification, ["security", "facilities", "administration"])
  }

  async getNotifications(department: string, limit = 50): Promise<Notification[]> {
    return mockNotifications
      .filter((n) => n.department === department || n.department === "all" || n.department === "system")
      .slice(0, limit)
  }

  async markAsRead(notificationId: string): Promise<boolean> {
    const notification = mockNotifications.find((n) => n.id === notificationId)
    if (notification) {
      notification.read = true
      return true
    }
    return false
  }

  async getUnreadCount(department: string): Promise<number> {
    return mockNotifications.filter(
      (n) => !n.read && (n.department === department || n.department === "all" || n.department === "system"),
    ).length
  }
}

export const notificationService = new NotificationService()

// Utility functions for integration
export async function notifyNewReport(report: Report, aiAnalysis: AIAnalysis): Promise<void> {
  await notificationService.sendNewReportNotification(report, aiAnalysis)

  // Send high-priority alert for urgent reports with high AI risk
  if (report.urgency === "high" && aiAnalysis.riskLevel === "high") {
    await notificationService.sendHighPriorityAlert(report, aiAnalysis)
  }
}

export async function notifyStatusChange(report: Report, oldStatus: string, newStatus: string): Promise<void> {
  await notificationService.sendStatusUpdateNotification(report, oldStatus, newStatus)
}

export async function notifySystemEvent(
  title: string,
  message: string,
  urgency: "low" | "medium" | "high" = "medium",
): Promise<void> {
  await notificationService.sendSystemAlert(title, message, urgency)
}
