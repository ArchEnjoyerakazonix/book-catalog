package com.example.bookcatalog;

import com.zaxxer.hikari.HikariDataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;
import org.springframework.context.annotation.Bean;

import javax.sql.DataSource;
import java.io.File;
import java.sql.Connection;
import java.sql.DriverManager;

@SpringBootApplication(exclude = {DataSourceAutoConfiguration.class})
public class BookCatalogApplication {
    public static void main(String[] args) {
        SpringApplication.run(BookCatalogApplication.class, args);
    }

    @Bean
    public DataSource dataSource(
            @Value("${spring.datasource.url}") String url,
            @Value("${spring.datasource.username}") String username,
            @Value("${spring.datasource.password}") String password
    ) {
        try {
            DriverManager.setLoginTimeout(2);
            try (Connection ignored = DriverManager.getConnection(url, username, password)) {
                HikariDataSource mysql = new HikariDataSource();
                mysql.setJdbcUrl(url);
                mysql.setUsername(username);
                mysql.setPassword(password);
                return mysql;
            }
        } catch (Exception e) {
            System.out.println("MySQL unavailable, using local H2 database.");
            String dbDir = System.getProperty("user.home") + File.separator + "book_catalog_data";
            new File(dbDir).mkdirs();
            String h2Path = dbDir.replace("\\", "/") + "/book_catalog";
            HikariDataSource h2 = new HikariDataSource();
            h2.setJdbcUrl("jdbc:h2:file:" + h2Path + ";MODE=MySQL;NON_KEYWORDS=YEAR;DB_CLOSE_DELAY=-1");
            h2.setUsername("sa");
            h2.setPassword("");
            return h2;
        }
    }
}
