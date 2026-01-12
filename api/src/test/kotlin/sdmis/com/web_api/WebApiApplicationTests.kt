package sdmis.com.web_api

import org.junit.jupiter.api.Test
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.test.context.ActiveProfiles

@SpringBootTest(
  properties = [
    "KC_JWK_SET_URI=http://dummy.invalid/certs",
    "KC_CLIENT_ID=sdmis-frontend",
    "ADMIN_ROLE=FRONT_ADMIN"
  ]
)
@ActiveProfiles("test")
class WebApiApplicationTests {
  @Test fun contextLoads() {}
}
