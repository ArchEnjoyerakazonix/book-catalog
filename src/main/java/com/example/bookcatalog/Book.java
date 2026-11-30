package com.example.bookcatalog;

public record Book(Long id, String title, String author, String genre, Integer year, String status) {
}
