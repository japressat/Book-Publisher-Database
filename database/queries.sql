USE BookPublisherDB;

SELECT AuthorID, FirstName, LastName

FROM Authors

ORDER BY LastName, FirstName;


SELECT B.BookID, B.Title, B.Genre, B.Status, B.GoalPublicationDate, B.PublicationDate

FROM Books B

JOIN Writes W ON B.BookID = W.BookID

WHERE W.AuthorID = 1;


SELECT B.BookID, B.Title, B.Genre, B.Status, B.GoalPublicationDate, B.PublicationDate

FROM Books B

JOIN Writes W ON B.BookID = W.BookID

WHERE W.AuthorID = 1

ORDER BY B.GoalPublicationDate IS NULL, B.GoalPublicationDate ASC;


SELECT C.CheckinID, B.Title, C.CheckinDate, C.Purpose, C.Notes, E.FirstName AS EditorFirstName, E.LastName AS EditorLastName

FROM Checkins C

JOIN Books B ON C.BookID = B.BookID 

JOIN Writes W ON B.BookID = W.BookID

JOIN Editors E ON C.EditorID = E.EditorID

WHERE W.AuthorID = 1 AND B.Status = 'In Progress' AND C.Completed = FALSE AND C.CheckinDate >= CURDATE()

ORDER BY C.CheckinDate ASC;




SELECT EditorID, FirstName, LastName

FROM Editors

ORDER BY LastName,FirstName;


SELECT B.BookID, B.Title, B.Genre, B.Status, B.GoalPublicationDate, B.PublicationDate

FROM Books B

JOIN Edits E ON B.BookID = E.BookID

WHERE E.EditorID = 1

ORDER BY B.GoalPublicationDate IS NULL, B.GoalPublicationDate ASC;


SELECT C.CheckinID, B.Title, C.CheckinDate,  C.Purpose, C.Notes, C.Completed, E.FirstName AS EditorFirstName, E.LastName AS EditorLastName

FROM Checkins C

JOIN Books B ON C.BookID = B.BookID

JOIN Editors E ON C.EditorID = E.EditorID

JOIN Edits ED ON B.BookID = ED.BookID

WHERE ED.EditorID = 1

ORDER BY C.Completed ASC, C.CheckinDAte ASC;


START TRANSACTION;

UPDATE Books

SET Status = 'Submitted'

WHERE BookID = 1 AND EXISTS(

    SELECT 1

    FROM Edits

    WHERE Edits.BookID = Books.BookID AND EditorID = 1

);


UPDATE Books

SET GoalPublicationDate = '2027-07-20'

WHERE BOOKID = 10 AND EXISTS (

    SELECT 1

    FROM Edits

    WHERE Edits.BookID = Books.BookID AND EditorID = 1
   
);

INSERT INTO Checkins (CheckinDate, Purpose, Notes, Completed, BookID, EditorID)

SELECT '2027-01-25', 'Manuscript progress review', NULL, FALSE, B.BookID, ED.EditorID

FROM Books B

JOIN Edits ED ON B.BookID = ED.BookID

WHERE B.BookID = 2 AND ED.EditorID = 1 AND B.Status = 'In Progress';


UPDATE Checkins

SET CheckinDate = '2026-12-23'

WHERE CheckinID = 5 AND EditorID = 1 AND Completed = FALSE AND EXISTS(
    
    SELECT 1

    FROM Edits
    
    WHERE Edits.BookID = Checkins.BookID AND Edits.EditorID = 1

);

UPDATE Checkins

SET Completed = TRUE, Notes = 'Reviewed manuscript progress.'

WHERE CheckinID = 2 AND EditorID = 1 AND Completed = FALSE AND EXISTS(

    SELECT 1

    FROM Edits

    WHERE Edits.BookID = Checkins.BookID AND Edits.EditorID = 1

);


SELECT BookID, Title, Status, GoalPublicationDate

FROM Books

WHERE BookID IN (1,10);

SELECT CheckinID, CheckinDate, Purpose, Notes, Completed, BookID, EditorID

FROM Checkins

WHERE CheckinID IN (2,5) or CheckinID > 12;

ROLLBACK;



SELECT B.BookID, B.Title, B.Genre, B.Status, GROUP_CONCAT(

    DISTINCT CONCAT(A.FirstName, ' ', A.LastName)

    ORDER BY A.LastName, A.FirstName SEPARATOR ', '
    
     ) AS Authors,

     I.ImprintName, P.PublisherName

FROM Books B

JOIN Writes W ON B.BookID = W.BookID

JOIN Authors A ON W.AuthorID = A.AuthorID

LEFT JOIN Imprints I ON B.ImprintID = I.ImprintID

LEFT JOIN Publishers P ON I.PublisherID = P.PublisherID

GROUP BY B.BookID, B.Title, B.Genre, B.Status, I.ImprintName, P.PublisherName

ORDER BY B.Title;


SELECT BookID, Title, Genre, Status, GoalPublicationDate, PublicationDate

FROM Books

WHERE Title LIKE '%IRON MAN%'

ORDER BY Title;

SELECT Status, COUNT(*) AS BookCount

FROM Books

GROUP BY Status

ORDER BY BookCount DESC, Status ASC;



SELECT B.BookID, B.Title

FROM Books B

WHERE NOT EXISTS(

    SELECT 1

    FROM Writes W

    WHERE W.BookID = B.BookID

);


SELECT C.CheckinID, C.BookID, C.EditorID

FROM Checkins C

WHERE NOT EXISTS(

    SELECT 1

    FROM Edits E

    WHERE E.BookID = C.BookID AND E.EditorID = C.EditorID

);


SELECT BookID, Title, Status, GoalPublicationDate

FROM Books

WHERE BookID IN (1,10);

SELECT COUNT(*) AS TotalCheckins

FROM Checkins;


SELECT CheckinID, CheckinDate, Completed, Notes

FROM Checkins

WHERE CheckinID IN (2, 5);