package org.example.stemple.noteCards.models;

import java.time.LocalDateTime;

public record NoteCard(long id, String back, String title,
                       boolean isPublic, LocalDateTime createdAt,
                       LocalDateTime updatedAt, long subcategoryId, long userId, String front) {
}
