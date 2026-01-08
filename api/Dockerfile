# Build
FROM gradle:jdk21-jammy AS build

# Stable tmp + disable JVM perfdata (prevents /tmp/hsperfdata_* race with kaniko snapshot)
RUN mkdir -p /home/gradle/tmp
ENV GRADLE_OPTS="-Djava.io.tmpdir=/home/gradle/tmp"
ENV JAVA_TOOL_OPTIONS="-XX:-UsePerfData"

COPY --chown=gradle:gradle . /home/gradle/src
WORKDIR /home/gradle/src

# Tests are skipped for faster builds (!!!!! only for dev env !!!!!)
RUN gradle build --no-daemon -x test

# Run
FROM eclipse-temurin:21-jre-jammy
EXPOSE 8080
COPY --from=build /home/gradle/src/build/libs/*.jar app.jar
ENTRYPOINT ["java", "-jar", "/app.jar"]
