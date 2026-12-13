package com.bookpublisher.backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
public class DatabaseTestController {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseTestController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/api/health")
    public Map<String, Object> testDatabase() {

        Integer bookCount = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM Books",
            Integer.class
        );

        return Map.of(
            "status", "Connected",
            "database", "BookPublisherDB",
            "bookCount", bookCount
        );
    }
}