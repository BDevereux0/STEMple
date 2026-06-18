package org.example.stemple.noteCards.models;

public record VoteOnNote(long id, long userId, long noteId,
                         long noteValue) {
}
