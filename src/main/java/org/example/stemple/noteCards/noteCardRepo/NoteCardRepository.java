package org.example.stemple.noteCards.noteCardRepo;

import org.example.stemple.noteCards.models.NoteCard;

public interface NoteCardRepository {



    NoteCard findSingleNote(long noteCardId);
}
