# ---- build stage ----
FROM gradle:8.10.2-jdk17-jammy AS build
WORKDIR /home/gradle/src

RUN mkdir -p /home/gradle/tmp
ENV JAVA_TOOL_OPTIONS="-XX:-UsePerfData -Djava.io.tmpdir=/home/gradle/tmp"
ENV GRADLE_OPTS="-Djava.io.tmpdir=/home/gradle/tmp"

# Copy only the files needed for dependency resolution
COPY --chown=gradle:gradle gradle gradle
COPY --chown=gradle:gradle gradlew gradlew
COPY --chown=gradle:gradle build.gradle.kts settings.gradle.kts gradle.properties* ./

# For Kotlin compilation performance
RUN printf "%s\n" \
    "org.gradle.daemon=false" \
    "kotlin.daemon.enabled=false" \
    "kotlin.compiler.execution.strategy=in-process" \
    > /home/gradle/src/gradle.properties

# Download dependencies (cache)
RUN gradle --no-daemon dependencies || true

# Copy code
COPY --chown=gradle:gradle src src

# Build
RUN gradle --no-daemon bootJar -x test

# ---- run stage ----
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
EXPOSE 8081

# JVM container-safe
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70 -XX:InitialRAMPercentage=30 -XX:+UseG1GC -XX:+UseContainerSupport"

# Google Maps API Key (passed from GitLab CI variables)
ARG GOOGLE_MAPS_API_KEY
ENV GOOGLE_MAPS_API_KEY=${GOOGLE_MAPS_API_KEY}

COPY --from=build /home/gradle/src/build/libs/*.jar /app/app.jar
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
