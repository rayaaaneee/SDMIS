package sdmis.com.web_api.repositories

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import sdmis.com.web_api.models.UserNotification

@Repository
interface UserNotificationRepository : JpaRepository<UserNotification, Long> {
    
    fun findByUsernameAndIsReadFalseOrderByNotification_CreatedAtDesc(username: String): List<UserNotification>
    
    fun findByUsernameAndIsReadTrueOrderByNotification_CreatedAtDesc(username: String): List<UserNotification>
    
    fun findByUsernameOrderByNotification_CreatedAtDesc(username: String): List<UserNotification>
    
    fun findByUsernameAndNotificationId(username: String, notificationId: Long): UserNotification?
    
    fun countByUsernameAndIsReadFalse(username: String): Long
    
    @Query("""
        SELECT un FROM UserNotification un 
        WHERE un.username = :username AND un.notification.id IN :notificationIds
    """)
    fun findByUsernameAndNotificationIds(
        @Param("username") username: String, 
        @Param("notificationIds") notificationIds: List<Long>
    ): List<UserNotification>
}
