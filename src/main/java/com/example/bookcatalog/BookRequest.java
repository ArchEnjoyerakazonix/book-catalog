package com.example.bookcatalog;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record BookRequest(
        @NotBlank @Size(max = 160) String title,
        @NotBlank @Size(max = 120) String author,
        @NotBlank @Size(max = 80) String genre,
        @NotNull @Min(1) @Max(2100) Integer year,
        @NotBlank @Pattern(regexp = "available|borrowed") String status
) {
}
