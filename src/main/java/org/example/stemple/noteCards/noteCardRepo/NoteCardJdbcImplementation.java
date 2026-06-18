package org.example.stemple.noteCards.noteCardRepo;

import org.example.stemple.noteCards.models.NoteCard;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class NoteCardJdbcImplementation implements NoteCardRepository {

    private final JdbcTemplate jdbcTemplate;

    public NoteCardJdbcImplementation(JdbcTemplate jdbcTemplate){
        this.jdbcTemplate = jdbcTemplate;
    }

    Logger logger = LoggerFactory.getLogger(NoteCardJdbcImplementation.class);
    @Override
    public NoteCard findSingleNote(long noteCardId) {
        String query = "Select * from note_card where id = ?";
        return jdbcTemplate.queryForObject(
                query, (rs, rowNum) ->new NoteCard(
                        rs.getLong("id"),
                        rs.getString("back"),
                        rs.getString("title"),
                        rs.getBoolean("is_public"),
                        rs.getTimestamp("created_at").toLocalDateTime(),
                        rs.getTimestamp("updated_at").toLocalDateTime(),
                        rs.getLong("subcategory_id"),
                        rs.getLong("user_id"),
                        rs.getString("front")
                ), noteCardId
        );


    }
}