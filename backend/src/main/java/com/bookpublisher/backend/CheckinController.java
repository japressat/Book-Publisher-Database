package com.bookpublisher.backend;


import org.springframework.jdbc.core.JdbcTemplate;

import org.springframework.web.bind.annotation.*;

import org.springframework.http.HttpStatus;

import org.springframework.web.server.ResponseStatusException;


import java.util.Map;

import java.time.LocalDate;

import java.time.format.DateTimeParseException;


@RestController

@RequestMapping("/api/checkins")

public class CheckinController {

    private final JdbcTemplate jdbcTemplate;

    public CheckinController(JdbcTemplate jdbcTemplate) {

        this.jdbcTemplate = jdbcTemplate;
    }

    @PostMapping

    public Map<String, Object> scheduleCheckin(

            @RequestParam("bookId") int bookId,

            @RequestParam("editorId") int editorId,

            @RequestBody Map<String, String> request) {

        LocalDate date = validateDate(request.get("checkinDate"));

        String purpose = request.get("purpose");

        if (purpose == null || purpose.isBlank()

                || purpose.length() > 255) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "A valid check-in purpose is required."

            );

        }

        String sql = """

            INSERT INTO Checkins

                (CheckinDate, Purpose, Notes, Completed,

                 BookID, EditorID)

            SELECT ?, ?, NULL, FALSE, B.BookID, E.EditorID

            FROM Books B

            JOIN Edits E ON B.BookID = E.BookID

            WHERE B.BookID = ?

            AND E.EditorID = ?

            AND B.Status = 'In Progress'

            """;

        int rowsInserted = jdbcTemplate.update(

            sql, date, purpose, bookId, editorId

        );

        if (rowsInserted == 0) {

            throw new ResponseStatusException(

                HttpStatus.FORBIDDEN,

                "Editor not assigned or book not in progress."

            );

        }

        return Map.of(

            "message", "Check-in scheduled successfully.",

            "BookID", bookId,

            "EditorID", editorId,

            "CheckinDate", date.toString()

        );

    }

    @PatchMapping("/{checkinId}/reschedule")
   
    public Map<String, Object> rescheduleCheckin(
   
            @PathVariable("checkinId") int checkinId,
   
            @RequestParam("editorId") int editorId,
   
            @RequestBody Map<String, String> request) {

        LocalDate date = validateDate(request.get("checkinDate"));

        String sql = """
   
            UPDATE Checkins
   
            SET CheckinDate = ?
   
            WHERE CheckinID = ?
   
            AND EditorID = ?
   
            AND Completed = FALSE
   
            AND EXISTS (
   
                SELECT 1
   
                FROM Edits
   
                WHERE Edits.BookID = Checkins.BookID
   
                AND Edits.EditorID = ?
   
            )
   
            """;

        int rowsUpdated = jdbcTemplate.update(
   
            sql, date, checkinId, editorId, editorId
   
        );

        if (rowsUpdated == 0) {
   
            throw new ResponseStatusException(
   
                HttpStatus.FORBIDDEN,
   
                "Check-in cannot be rescheduled by this editor."
   
            );
   
        }

        return Map.of(
   
            "message", "Check-in rescheduled successfully.",
   
            "CheckinID", checkinId,
   
            "CheckinDate", date.toString()
   
        );
   
    }


    @PatchMapping("/{checkinId}/complete")

    public Map<String, Object> completeCheckin(

            @PathVariable("checkinId") int checkinId,

            @RequestParam("editorId") int editorId,

            @RequestBody Map<String, String> request) {


        String notes = request.get("notes");

        String sql = """

            UPDATE Checkins

            SET Completed = TRUE, Notes = ?

            WHERE CheckinID = ?

            AND EditorID = ?

            AND Completed = FALSE

            AND EXISTS (

                SELECT 1

                FROM Edits

                WHERE Edits.BookID = Checkins.BookID

                AND Edits.EditorID = ?

            )

            """;

        int rowsUpdated = jdbcTemplate.update(

            sql, notes, checkinId, editorId, editorId

        );

        if (rowsUpdated == 0) {

            throw new ResponseStatusException(

                HttpStatus.FORBIDDEN,

                "Check-in cannot be completed by this editor."

            );

        }

        return Map.of(

            "message", "Check-in completed successfully.",

            "CheckinID", checkinId,

            "Completed", true

        );

    }

    private LocalDate validateDate(String dateValue) {

        if (dateValue == null || dateValue.isBlank()) {
         
            throw new ResponseStatusException(
         
                HttpStatus.BAD_REQUEST,
         
                "Check-in date is required."
         
            );
        
        }

        LocalDate date;

        try {
            date = LocalDate.parse(dateValue);
        } catch (DateTimeParseException e) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Use the date format YYYY-MM-DD."
            );
        }

        if (date.isBefore(LocalDate.now())) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "Check-in date cannot be in the past."

            );

        }

        return date;

    }

}