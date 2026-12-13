package com.bookpublisher.backend;


import org.springframework.jdbc.core.JdbcTemplate;

import org.springframework.web.bind.annotation.*;


import java.util.List;

import java.util.Map;

@RestController

@RequestMapping("/api/catalog")

public class CatalogController{

    private final JdbcTemplate jdbcTemplate;

    public CatalogController(JdbcTemplate jdbctemplate){

    this.jdbcTemplate = jdbctemplate;

}

@GetMapping

public List<Map<String, Object>> getBooks(

    @RequestParam(value = "search", defaultValue = "") String search){

        String sql = """
        
            SELECT B.BookID, B.Title, B.ISBN, B.Genre,
                       
                       B.Status, B.GoalPublicationDate,
                       
                       B.PublicationDate,
                       
                       GROUP_CONCAT(
                       
                           CONCAT(A.FirstName, ' ', A.LastName)
                       
                           ORDER BY A.LastName, A.FirstName
                       
                           SEPARATOR ', '
                       
                       ) AS Authors,
                       
                       I.ImprintName,
                       
                       P.PublisherName
                
                FROM Books B
                
                JOIN Writes W ON B.BookID = W.BookID
                
                JOIN Authors A ON W.AuthorID = A.AuthorID
                
                LEFT JOIN Imprints I ON B.ImprintID = I.ImprintID
                
                LEFT JOIN Publishers P ON I.PublisherID = P.PublisherID
                
                WHERE B.Title LIKE ?
                
                GROUP BY B.BookID, B.Title, B.ISBN, B.Genre,
                
                         B.Status, B.GoalPublicationDate,
                
                         B.PublicationDate, I.ImprintName,
                
                         P.PublisherName
                
                ORDER BY B.Title
                
                """;

        return jdbcTemplate.queryForList(sql, "%" + search + "%");

    }

   @GetMapping("/status-counts")

    public List<Map<String, Object>> getStatusCounts(){

        String sql = """
                
                SELECT Status, COUNT(*) AS BookCount
                
                FROM Books
                
                GROUP BY Status
                
                ORDER BY BookCount DESC, Status ASC
                
                """;

        return jdbcTemplate.queryForList(sql);


    }

}




