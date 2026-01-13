package sdmis.com.web_api.controllers

import org.springframework.http.ResponseEntity
import org.springframework.messaging.handler.annotation.MessageMapping
import org.springframework.messaging.handler.annotation.SendTo
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.jwt.Jwt
import org.springframework.web.bind.annotation.*
import sdmis.com.web_api.services.CreateNotificationRequest
import sdmis.com.web_api.services.NotificationResponse
import sdmis.com.web_api.services.NotificationService

@RestController
@RequestMapping("/notifications")
class NotificationController(
    private val notificationService: NotificationService
) {
    
    /**
     * Get all unread notifications for the current user
     */
    @GetMapping
    fun getUnreadNotifications(
        @AuthenticationPrincipal jwt: Jwt
    ): ResponseEntity<List<NotificationResponse>> {
        val username = jwt.getClaimAsString("preferred_username")
        return ResponseEntity.ok(notificationService.getUnreadNotifications(username))
    }
    
    /**
     * Get notification history (read notifications)
     */
    @GetMapping("/history")
    fun getNotificationHistory(
        @AuthenticationPrincipal jwt: Jwt
    ): ResponseEntity<List<NotificationResponse>> {
        val username = jwt.getClaimAsString("preferred_username")
        return ResponseEntity.ok(notificationService.getReadNotifications(username))
    }
    
    /**
     * Get all notifications (both read and unread)
     */
    @GetMapping("/all")
    fun getAllNotifications(
        @AuthenticationPrincipal jwt: Jwt
    ): ResponseEntity<List<NotificationResponse>> {
        val username = jwt.getClaimAsString("preferred_username")
        return ResponseEntity.ok(notificationService.getAllNotifications(username))
    }
    
    /**
     * Get unread notification count
     */
    @GetMapping("/count")
    fun getUnreadCount(
        @AuthenticationPrincipal jwt: Jwt
    ): ResponseEntity<Map<String, Long>> {
        val username = jwt.getClaimAsString("preferred_username")
        return ResponseEntity.ok(mapOf("count" to notificationService.getUnreadCount(username)))
    }
    
    /**
     * Mark a specific notification as read
     */
    @PutMapping("/{id}/read")
    fun markAsRead(
        @PathVariable id: Long,
        @AuthenticationPrincipal jwt: Jwt
    ): ResponseEntity<NotificationResponse> {
        val username = jwt.getClaimAsString("preferred_username")
        return ResponseEntity.ok(notificationService.markAsRead(username, id))
    }
    
    /**
     * Mark all notifications as read
     */
    @PutMapping("/read-all")
    fun markAllAsRead(
        @AuthenticationPrincipal jwt: Jwt
    ): ResponseEntity<List<NotificationResponse>> {
        val username = jwt.getClaimAsString("preferred_username")
        return ResponseEntity.ok(notificationService.markAllAsRead(username))
    }
    
    /**
     * Create a new notification (Admin only)
     */
    @PostMapping
    fun createNotification(
        @RequestBody request: CreateNotificationRequest,
        @AuthenticationPrincipal jwt: Jwt
    ): ResponseEntity<NotificationResponse> {
        val username = jwt.getClaimAsString("preferred_username")
        return ResponseEntity.ok(notificationService.createNotification(request, username))
    }
}
