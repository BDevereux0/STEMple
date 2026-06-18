package org.example.stemple.noteCards.models;

import java.time.LocalDateTime;

public record Subcategories(
        long id, String subcategoryName,
        LocalDateTime createdAt, LocalDateTime updatedAt,
        long subjectId
        ) {





}
