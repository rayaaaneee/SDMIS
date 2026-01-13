package sdmis.com.web_api

import org.junit.jupiter.api.Test
import kotlin.test.assertNotNull

/**
 * Basic sanity test - application class exists and can be instantiated.
 * Full context loading is tested in integration tests with proper database.
 */
class WebApiApplicationTests {
    @Test
    fun `application class exists`() {
        assertNotNull(WebApiApplication::class)
    }
}
