package com.bookpublisher.backend;

import org.springframework.jdbc.core.JdbcTemplate;

import org.springframework.web.bind.annotation.*;

import java.util.List;

import java.util.Map;



@RestController

@RequestMapping("/api/authors")

public class AuthorController{

    private final JdbcTemplate jdbcTemplate;

    public AuthorController (JdbcTemplate jdbcTemplate){

        this.jdbcTemplate = jdbcTemplate;

    }

    @GetMapping

    public List<Map<String, Object>> getAuthors(){

        String sql = """

        SELECT AuthorID, FirstName, LastName

        FROM Authors

        ORDER BY LastName, FirstName

        """;

        return jdbcTemplate.queryForList(sql);

    }

    @GetMapping("/{authorId}/books")

    public List<Map<String, Object>> getAuthorBooks( @PathVariable ("authorId") int authorId){

        String sql = """

            SELECT B.BookID, B.Title, B.Genre, B.Status, B.GoalPublicationDate, B.PublicationDate
            
            FROM Books B
            
            JOIN Writes W ON B.BookID = W.BookID
            
            WHERE W.AuthorID = ?
            
            ORDER BY B.GoalPublicationDate IS NULL,  B.GoalPublicationDate ASC
            
            """;

            return jdbcTemplate.queryForList(sql, authorId);
    }

    @GetMapping("/{authorId}/checkins")

    public List<Map<String, Object>> getAuthorCheckins( @PathVariable("authorId") int authorId){
    
    String sql = """
            
            SELECT C.CheckinID, B.Title, C.CheckinDate, C.Purpose, C.Notes, E.FirstName AS EditorFirstName, E.LastName AS EditorLastName
            
            FROM Checkins C
            
            JOIN Books B ON C.BookID = B.BookID
            
            JOIN Writes W ON B.BookID = W.BookID
            
            JOIN Editors E ON C.EditorID = E.EditorID
            
            WHERE W.AuthorID = ? AND B.Status = 'In Progress' AND C.Completed = FALSE AND C.CheckinDate >= CURDATE()
            
            ORDER BY C.CheckinDate ASC
           
           """;

    return jdbcTemplate.queryForList(sql, authorId);

        }
    
    }


