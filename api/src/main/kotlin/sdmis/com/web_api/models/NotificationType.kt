package sdmis.com.web_api.models

import jakarta.persistence.*

@Entity
@Table(name = "notification_type")
data class NotificationType(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "notification_type_id")
    val id: Int? = null,

    @Column(nullable = false, unique = true)
    val code: String,

    @Column(nullable = false)
    val label: String,

    val description: String? = null,

    @Column(nullable = false)
    val severity: String = "info" // info, warning, success, error
)
