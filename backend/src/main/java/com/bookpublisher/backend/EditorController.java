package com.bookpublisher.backend;

import org.springframework.jdbc.core.JdbcTemplate;

import org.springframework.web.bind.annotation.*;

import java.util.List;

import java.util.Map;

@RestController

@RequestMapping("/api/editors")

public class EditorController{

    private final JdbcTemplate jdbcTemplate;

    public EditorController(JdbcTemplate jdbcTemplate){

        this.jdbcTemplate = jdbcTemplate;

    }

    @GetMapping

    public List<Map<String, Object>> getEditor(){

        String sql = """

            SELECT EditorID, FirstName, LastName
        
            FROM Editors
            
            ORDER BY LastName, FirstName
            
            """;

        return jdbcTemplate.queryForList(sql);

    }

    @GetMapping ("/{editorId}/books")

    public List<Map<String, Object>> getEditorBooks(@PathVariable("editorId") int editorId){

        String sql = """

            SELECT B.BookID, B.Title, B.Genre, B.Status, B.GoalPublicationDate, B.PublicationDate
            
            FROM Books B
            
            JOIN Edits E ON B.BookID = E.BookID
            
            WHERE E.EditorID = ?
            
            ORDER BY B.GoalPublicationDate IS NULL, B.GoalPublicationDate ASC
            
            """;

        return jdbcTemplate.queryForList(sql, editorId);

    }
    
    @GetMapping ("/{editorId}/checkins")

    public List<Map<String, Object>> getEditorCheckins(@PathVariable("editorId") int editorId){

        String sql = """
            SELECT C.CheckinID, C.BookID, B.Title, C.CheckinDate, C.Purpose, C.Notes, C.Completed, C.EditorID, E.FirstName AS EditorFirstName, E.LastName AS EditorLastName
            
            FROM Checkins C
            
            JOIN Books B ON C.BookID = B.BookID
            
            JOIN Editors E ON C.EditorID = E.EditorID
            
            JOIN Edits ED ON B.BookID = ED.BookID
            
            WHERE ED.EditorID = ?
            
            ORDER BY C.Completed ASC, C.CheckinDate ASC
            
            """;

        return jdbcTemplate.queryForList(sql, editorId);
    }
    
}