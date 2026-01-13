package sdmis.com.web_api.models

import jakarta.persistence.*
import java.time.Instant

@Entity
@Table(name = "notification")
data class Notification(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "notification_id")
    val id: Long? = null,

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "notification_type_id", nullable = false)
    val notificationType: NotificationType,

    @Column(nullable = false)
    val title: String,

    @Column(nullable = false, columnDefinition = "TEXT")
    val message: String,

    @Column(name = "target_username")
    val targetUsername: String? = null, // null = broadcast to all users

    @Column(name = "related_entity_type")
    val relatedEntityType: String? = null, // "incident", "vehicle", "firefighter", etc.

    @Column(name = "related_entity_id")
    val relatedEntityId: Long? = null,

    @Column(name = "created_at", nullable = false)
    val createdAt: Instant = Instant.now(),

    @Column(name = "created_by")
    val createdBy: String? = null // username of creator or "SYSTEM"
)
