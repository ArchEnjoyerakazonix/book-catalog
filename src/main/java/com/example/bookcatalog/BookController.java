package com.example.bookcatalog;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

@RestController
public class BookController {
    private final JdbcTemplate jdbc;

    public BookController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private Book mapBook(ResultSet rs, int rowNum) throws SQLException {
        return new Book(
                rs.getLong("id"),
                rs.getString("title"),
                rs.getString("author"),
                rs.getString("genre"),
                rs.getInt("pub_year"),
                rs.getString("status")
        );
    }

    @GetMapping("/api/books")
    public List<Book> list(
            @RequestParam(defaultValue = "title") String sortBy,
            @RequestParam(defaultValue = "none") String groupBy,
            @RequestParam(defaultValue = "") String search
    ) {
        String order = "title";
        if ("author".equals(sortBy)) {
            order = "author";
        } else if ("year".equals(sortBy)) {
            order = "pub_year";
        }

        if ("genre".equals(groupBy)) {
            order = "genre, " + order;
        } else if ("author".equals(groupBy)) {
            order = "author, " + order;
        }

        String q = "%" + search + "%";
        return jdbc.query(
                "SELECT id, title, author, genre, pub_year, status FROM books " +
                        "WHERE title LIKE ? OR author LIKE ? OR genre LIKE ? " +
                        "ORDER BY " + order + " ASC",
                this::mapBook,
                q, q, q
        );
    }

    @GetMapping("/api/books/{id}")
    public Book get(@PathVariable long id) {
        List<Book> books = jdbc.query(
                "SELECT id, title, author, genre, pub_year, status FROM books WHERE id = ?",
                this::mapBook,
                id
        );
        if (books.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Գիրքը չի գտնվել։");
        }
        return books.get(0);
    }

    @PostMapping("/api/books")
    @ResponseStatus(HttpStatus.CREATED)
    public void create(@Valid @RequestBody BookRequest book) {
        jdbc.update(
                "INSERT INTO books (title, author, genre, pub_year, status) VALUES (?, ?, ?, ?, ?)",
                book.title().trim(),
                book.author().trim(),
                book.genre().trim(),
                book.year(),
                book.status()
        );
    }

    @PutMapping("/api/books/{id}")
    public void update(@PathVariable long id, @Valid @RequestBody BookRequest book) {
        int rows = jdbc.update(
                "UPDATE books SET title = ?, author = ?, genre = ?, pub_year = ?, status = ? WHERE id = ?",
                book.title().trim(),
                book.author().trim(),
                book.genre().trim(),
                book.year(),
                book.status(),
                id
        );
        if (rows == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Գիրքը չի գտնվել։");
        }
    }

    @DeleteMapping("/api/books/{id}")
    public void delete(@PathVariable long id) {
        int rows = jdbc.update("DELETE FROM books WHERE id = ?", id);
        if (rows == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Գիրքը չի գտնվել։");
        }
    }
}
