package sdmis.com.web_api.services

import org.springframework.messaging.simp.SimpMessagingTemplate
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import sdmis.com.web_api.models.Notification
import sdmis.com.web_api.models.NotificationType
import sdmis.com.web_api.models.UserNotification
import sdmis.com.web_api.repositories.NotificationRepository
import sdmis.com.web_api.repositories.NotificationTypeRepository
import sdmis.com.web_api.repositories.UserNotificationRepository
import java.time.Instant

data class NotificationResponse(
    val id: Long,
    val title: String,
    val message: String,
    val type: String, // severity: info, warning, success, error
    val typeCode: String, // notification type code
    val timestamp: String,
    val read: Boolean,
    val relatedEntityType: String?,
    val relatedEntityId: Long?,
    val createdBy: String?
)

data class CreateNotificationRequest(
    val typeCode: String,
    val title: String,
    val message: String,
    val targetUsername: String? = null, // null for broadcast
    val relatedEntityType: String? = null,
    val relatedEntityId: Long? = null
)

@Service
class NotificationService(
    private val notificationRepository: NotificationRepository,
    private val notificationTypeRepository: NotificationTypeRepository,
    private val userNotificationRepository: UserNotificationRepository,
    private val messagingTemplate: SimpMessagingTemplate
) {
    
    @Transactional
    fun createNotification(request: CreateNotificationRequest, createdBy: String): NotificationResponse {
        val notificationType = notificationTypeRepository.findByCode(request.typeCode)
            ?: throw IllegalArgumentException("Unknown notification type: ${request.typeCode}")
        
        val notification = Notification(
            notificationType = notificationType,
            title = request.title,
            message = request.message,
            targetUsername = request.targetUsername,
            relatedEntityType = request.relatedEntityType,
            relatedEntityId = request.relatedEntityId,
            createdBy = createdBy
        )
        
        val savedNotification = notificationRepository.save(notification)
        
        // Create user notification entry if targeted to specific user
        val response = if (request.targetUsername != null) {
            val userNotification = UserNotification(
                notification = savedNotification,
                username = request.targetUsername,
                isRead = false
            )
            userNotificationRepository.save(userNotification)
            
            // Send to specific user via WebSocket
            messagingTemplate.convertAndSendToUser(
                request.targetUsername,
                "/queue/notifications",
                toResponse(savedNotification, false)
            )
            
            toResponse(savedNotification, false)
        } else {
            // Broadcast notification - send to all subscribers
            val response = toResponse(savedNotification, false)
            messagingTemplate.convertAndSend("/topic/notifications", response)
            response
        }
        
        return response
    }
    
    @Transactional
    fun createSystemNotification(
        typeCode: String,
        title: String,
        message: String,
        targetUsername: String? = null,
        relatedEntityType: String? = null,
        relatedEntityId: Long? = null
    ): NotificationResponse {
        return createNotification(
            CreateNotificationRequest(
                typeCode = typeCode,
                title = title,
                message = message,
                targetUsername = targetUsername,
                relatedEntityType = relatedEntityType,
                relatedEntityId = relatedEntityId
            ),
            "SYSTEM"
        )
    }
    
    @Transactional(readOnly = true)
    fun getUnreadNotifications(username: String): List<NotificationResponse> {
        // Get user-specific notifications
        val userNotifications = userNotificationRepository
            .findByUsernameAndIsReadFalseOrderByNotification_CreatedAtDesc(username)
        
        // Get broadcast notifications and create UserNotification entries if needed
        val broadcastNotifications = notificationRepository.findAllBroadcast()
        val existingUserNotificationIds = userNotificationRepository
            .findByUsernameOrderByNotification_CreatedAtDesc(username)
            .map { it.notification.id }
        
        // Create user notification entries for broadcasts user hasn't seen yet
        val newUserNotifications = broadcastNotifications
            .filter { it.id !in existingUserNotificationIds }
            .map { notification ->
                userNotificationRepository.save(
                    UserNotification(
                        notification = notification,
                        username = username,
                        isRead = false
                    )
                )
            }
        
        // Combine all unread notifications
        val allUnread = (userNotifications + newUserNotifications)
            .filter { !it.isRead }
            .sortedByDescending { it.notification.createdAt }
        
        return allUnread.map { toResponse(it.notification, false) }
    }
    
    @Transactional(readOnly = true)
    fun getReadNotifications(username: String): List<NotificationResponse> {
        return userNotificationRepository
            .findByUsernameAndIsReadTrueOrderByNotification_CreatedAtDesc(username)
            .map { toResponse(it.notification, true) }
    }
    
    @Transactional(readOnly = true)
    fun getAllNotifications(username: String): List<NotificationResponse> {
        // Ensure all broadcast notifications have UserNotification entries
        getUnreadNotifications(username)
        
        return userNotificationRepository
            .findByUsernameOrderByNotification_CreatedAtDesc(username)
            .map { toResponse(it.notification, it.isRead) }
    }
    
    @Transactional
    fun markAsRead(username: String, notificationId: Long): NotificationResponse {
        val userNotification = userNotificationRepository
            .findByUsernameAndNotificationId(username, notificationId)
            ?: throw IllegalArgumentException("Notification not found for user")
        
        val updated = userNotification.copy(
            isRead = true,
            readAt = Instant.now()
        )
        userNotificationRepository.save(updated)
        
        return toResponse(updated.notification, true)
    }
    
    @Transactional
    fun markAllAsRead(username: String): List<NotificationResponse> {
        val unread = userNotificationRepository
            .findByUsernameAndIsReadFalseOrderByNotification_CreatedAtDesc(username)
        
        val updated = unread.map { un ->
            userNotificationRepository.save(
                un.copy(isRead = true, readAt = Instant.now())
            )
        }
        
        return updated.map { toResponse(it.notification, true) }
    }
    
    @Transactional(readOnly = true)
    fun getUnreadCount(username: String): Long {
        // First ensure broadcast notifications are tracked
        getUnreadNotifications(username)
        return userNotificationRepository.countByUsernameAndIsReadFalse(username)
    }
    
    private fun toResponse(notification: Notification, isRead: Boolean): NotificationResponse {
        return NotificationResponse(
            id = notification.id!!,
            title = notification.title,
            message = notification.message,
            type = notification.notificationType.severity,
            typeCode = notification.notificationType.code,
            timestamp = notification.createdAt.toString(),
            read = isRead,
            relatedEntityType = notification.relatedEntityType,
            relatedEntityId = notification.relatedEntityId,
            createdBy = notification.createdBy
        )
    }
}
