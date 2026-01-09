package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.RestController
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping

@RestController
@RequestMapping("/api")
class HomeController {

    @GetMapping
    fun home(): String {
        return "Hello World!"
    }
}
