package sdmis.com.web_api.repositories

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository
import sdmis.com.web_api.models.Notification

@Repository
interface NotificationRepository : JpaRepository<Notification, Long> {
    
    @Query("""
        SELECT n FROM Notification n 
        WHERE n.targetUsername IS NULL OR n.targetUsername = :username 
        ORDER BY n.createdAt DESC
    """)
    fun findAllForUser(@Param("username") username: String): List<Notification>
    
    @Query("""
        SELECT n FROM Notification n 
        WHERE n.targetUsername IS NULL 
        ORDER BY n.createdAt DESC
    """)
    fun findAllBroadcast(): List<Notification>
}
