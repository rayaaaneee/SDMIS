package sdmis.com.web_api

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.amqp.rabbit.annotation.EnableRabbit

@EnableRabbit
@SpringBootApplication
class WebApiApplication {
	companion object {
		@JvmStatic
		fun main(args: Array<String>) {
			runApplication<WebApiApplication>(*args)
		}
	}

}

