rootProject.name = "web-api"

pluginManagement {
	repositories {
		gradlePluginPortal()
		mavenCentral()
	}
}

dependencyResolutionManagement {
	repositories {
		mavenCentral()
	}
}

// Allow Gradle to auto-download Java toolchains; the download repo is configured above
