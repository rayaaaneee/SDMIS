# Build
FROM gradle:jdk21-jammy AS build

# Stable tmp + avoid JVM perfdata + disable Kotlin daemon (prevents /tmp/* race with kaniko snapshot)
RUN mkdir -p /home/gradle/tmp
ENV GRADLE_OPTS="-Djava.io.tmpdir=/home/gradle/tmp -Dkotlin.daemon.enabled=false -Dkotlin.compiler.execution.strategy=in-process"
ENV JAVA_TOOL_OPTIONS="-XX:-UsePerfData -Djava.io.tmpdir=/home/gradle/tmp"
ENV KOTLIN_DAEMON_DISABLED=true

COPY --chown=gradle:gradle . /home/gradle/src
WORKDIR /home/gradle/src

# Tests are skipped for faster builds (!!!!! only for dev env !!!!!)
RUN gradle build --no-daemon -x test

# Run
FROM eclipse-temurin:21-jre-jammy
EXPOSE 8080
COPY --from=build /home/gradle/src/build/libs/*.jar app.jar
ENTRYPOINT ["java", "-jar", "/app.jar"]
