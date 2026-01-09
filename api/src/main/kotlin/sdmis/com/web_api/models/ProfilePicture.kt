package sdmis.com.web_api.models

import org.bson.types.ObjectId
import org.springframework.data.annotation.Id
import org.springframework.data.annotation.CreatedDate
import org.springframework.data.annotation.LastModifiedDate
import org.springframework.data.mongodb.core.mapping.Document
import org.springframework.data.mongodb.core.index.Indexed
import java.time.Instant

/**
 * ProfilePicture document stored in MongoDB Pictures collection
 * 
 * This document stores metadata about profile pictures while the actual
 * binary data is stored in GridFS. Each user can have only one profile picture
 * (enforced by unique index on userId).
 */
@Document(collection = "Pictures")
data class ProfilePicture(
    @Id
    val id: String? = null,
    
    @Indexed(unique = true)
    val userId: String,
    
    val filename: String,
    
    val contentType: String,
    
    val gridFsId: ObjectId,
    
    val size: Long,
    
    @CreatedDate
    val uploadDate: Instant? = null,
    
    @LastModifiedDate
    val lastModifiedDate: Instant? = null
)
