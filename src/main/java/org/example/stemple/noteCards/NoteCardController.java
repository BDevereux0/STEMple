package org.example.stemple.noteCards;

import org.example.stemple.noteCards.models.NoteCard;
import org.example.stemple.noteCards.noteCardRepo.NoteCardRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class NoteCardController {
    Logger logger = LoggerFactory.getLogger(NoteCardController.class);

    private final NoteCardRepository noteCardRepository;

    public NoteCardController(NoteCardRepository noteCardRepository){
        this.noteCardRepository = noteCardRepository;
    }

    @GetMapping("/api/notecards/1")
    public NoteCard test(){
        return noteCardRepository.findSingleNote(1);
    }
}
