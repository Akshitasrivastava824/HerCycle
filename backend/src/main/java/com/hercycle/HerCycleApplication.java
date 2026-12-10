package com.hercycle;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Main entry point for the HerCycle Menstrual Health & Period Tracking application.
 */
@SpringBootApplication
@EnableJpaAuditing
public class HerCycleApplication {

    public static void main(String[] args) {
        SpringApplication.run(HerCycleApplication.class, args);
    }
}
