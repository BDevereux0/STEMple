package org.example.stemple.noteCards.models;

import java.time.LocalDateTime;

public record Subject(long id, String subjectName,
                      LocalDateTime createdAt, LocalDateTime updatedAt) {
}
