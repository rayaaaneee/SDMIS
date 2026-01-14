package sdmis.com.web_api.models

import jakarta.persistence.*
import java.time.Instant

@Entity
@Table(name = "user_notification")
data class UserNotification(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_notification_id")
    val id: Long? = null,

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "notification_id", nullable = false)
    val notification: Notification,

    @Column(name = "username", nullable = false)
    val username: String,

    @Column(name = "is_read", nullable = false)
    val isRead: Boolean = false,

    @Column(name = "read_at")
    val readAt: Instant? = null
)
