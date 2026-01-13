package sdmis.com.web_api.config

import org.springframework.context.annotation.Configuration
import org.springframework.context.annotation.Profile
import org.springframework.data.mongodb.config.EnableMongoAuditing
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories

/**
 * Configuration MongoDB pour l'application SDMIS
 * 
 * Cette configuration active :
 * - Les repositories MongoDB avec Spring Data
 * - L'auditing automatique (createdDate, lastModifiedDate)
 * 
 * La connexion MongoDB est configurée via application.properties :
 * - spring.data.mongodb.uri=mongodb://sdmis_user:sdmis_pass@mongodb:27017/sdmis_files?authSource=admin
 * - spring.data.mongodb.database=sdmis_files
 */
@Configuration
@Profile("!test")
@EnableMongoRepositories(basePackages = ["sdmis.com.web_api.repository.mongo"])
@EnableMongoAuditing
class MongoConfig
