package sdmis.com.web_api.repositories

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import sdmis.com.web_api.models.NotificationType

@Repository
interface NotificationTypeRepository : JpaRepository<NotificationType, Long> {
    fun findByCode(code: String): NotificationType?
}
