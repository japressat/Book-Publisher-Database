package com.bookpublisher.backend;

import org.springframework.jdbc.core.JdbcTemplate;

import org.springframework.web.bind.annotation.*;

import org.springframework.http.HttpStatus;

import org.springframework.web.server.ResponseStatusException;


import java.util.Map;

import java.util.Set;

import java.time.LocalDate;

import java.time.format.DateTimeParseException;


@RestController

@RequestMapping("/api/books")

public class BookController{

    private final JdbcTemplate jdbcTemplate;

    public BookController(JdbcTemplate jdbcTemplate){

        this.jdbcTemplate = jdbcTemplate;

    }

    private static final Set<String> VALID_STATUSES = Set.of( 
        
        "In Progress",
        
        "Submitted",
        
        "Editing",
        
        "Copyediting",
        
        "Proofreading",
        
        "Ready for Publication",
        
        "Published"

    );

    @PatchMapping("/{bookId}/status")

    public Map<String, Object> updateBookStatus(

        @PathVariable("bookId") int bookId,

        @RequestParam("editorId") int editorId,

        @RequestBody Map<String, String> request){

        String status = request.get("status");

        if (status == null || !VALID_STATUSES.contains(status)) {
            
            throw new ResponseStatusException(
            
                HttpStatus.BAD_REQUEST,
            
                "Invalid publication status."
            
            );
        
        }

        String sql = """
        
            UPDATE Books
        
            SET Status = ?, PublicationDate = CASE
        
                    WHEN ? = 'Published'
                
                    THEN COALESCE(PublicationDate, CURDATE())
                
                    ELSE NULL
                
                END
            
            WHERE BookID = ?
            
            AND EXISTS (
            
                SELECT 1
            
                FROM Edits
            
                WHERE Edits.BookID = Books.BookID
            
                AND EditorID = ?
            
            )
            
            """;

        int rowsUpdated = jdbcTemplate.update(
            
            sql, status, status, bookId, editorId
        
        );

        if (rowsUpdated == 0) {
        
            throw new ResponseStatusException(
        
                HttpStatus.FORBIDDEN,
        
                "Book not found or editor not assigned."
        
            );
        
        }

        return Map.of(
            "message", "Book status updated successfully.",
            "BookID", bookId,
            "Status", status
        );
    }


    @PatchMapping("/{bookId}/goal-date")
   
    public Map<String, Object> updateGoalPublicationDate(
   
            @PathVariable("bookId") int bookId,
   
            @RequestParam("editorId") int editorId,
   
            @RequestBody Map<String, String> request) {

        String goalDate = request.get("goalPublicationDate");

        if (goalDate == null || goalDate.isBlank()) {
   
            throw new ResponseStatusException(
   
                HttpStatus.BAD_REQUEST,
   
                "Goal publication date is required."
   
            );
   
        }

        LocalDate date;

        try {
   
            date = LocalDate.parse(goalDate);
   
        } catch (DateTimeParseException e) {
   
            throw new ResponseStatusException(
   
                HttpStatus.BAD_REQUEST,
   
                "Use the date format YYYY-MM-DD."
   
            );
   
        }

        String sql = """
       
            UPDATE Books
       
            SET GoalPublicationDate = ?
       
            WHERE BookID = ?
       
            AND EXISTS (
       
                SELECT 1
       
                FROM Edits
       
                WHERE Edits.BookID = Books.BookID
       
                AND EditorID = ?
       
            )
       
            """;

        int rowsUpdated = jdbcTemplate.update(
        
            sql, date, bookId, editorId
       
        );

        if (rowsUpdated == 0) {
           
            throw new ResponseStatusException(
       
                HttpStatus.FORBIDDEN,
       
                "Book not found or editor not assigned."
       
            );
       
        }

        return Map.of( 
            
            "message", 
            
            "Goal publication date updated successfully.",
            
            "BookID", bookId,
    
            "GoalPublicationDate", goalDate
        );
    }
}


