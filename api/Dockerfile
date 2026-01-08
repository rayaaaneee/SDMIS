# Build
FROM gradle:jdk21-jammy AS build

RUN mkdir -p /home/gradle/tmp
ENV JAVA_TOOL_OPTIONS="-XX:-UsePerfData -Djava.io.tmpdir=/home/gradle/tmp"
ENV GRADLE_OPTS="-Djava.io.tmpdir=/home/gradle/tmp"

COPY --chown=gradle:gradle . /home/gradle/src
WORKDIR /home/gradle/src

# Force kotlin compilation in-process + disable kotlin daemon (most reliable)
RUN printf "%s\n" \
    "org.gradle.daemon=false" \
    "kotlin.daemon.enabled=false" \
    "kotlin.compiler.execution.strategy=in-process" \
    > /home/gradle/src/gradle.properties

# Clean gradle cache to avoid stale artifacts
RUN gradle clean --no-daemon

RUN gradle bootJar --no-daemon -x test 

# Run
FROM eclipse-temurin:21-jre-jammy
EXPOSE 8081

WORKDIR /app
# bootJar génère le JAR dans build/libs/ - copier le premier JAR trouvé
COPY --from=build /home/gradle/src/build/libs/*.jar /app/app.jar
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
