USE BookPublisherDB;

START TRANSACTION;


INSERT INTO Publishers

(PublisherID, PublisherName, Location, Email)

VALUES

(1, 'IRON MAN PUBLISHING', 'New York, NY', 'contact@ironmanpubl.example'),

(2, 'Captain America Press', 'New York, NY', 'contact@capamericapress.example'),

(3, 'Black Widow Books', 'Mount Vernon, OH ', 'contact@blackwidowbooks.example'),

(4, 'Hulk House', 'Dayton, OH', 'contact@hulkhouse.example'),

(5, 'Thor Press', 'Santa Fe, NM', 'contact@thorpress.example'),

(6, 'Hawkeye Publishing', 'Waverly, IA', 'contact@hawkeyepubl.example'),

(7, 'Scarlet Witch Press', 'West View, NJ', 'contact@wwpress.example'),

(8, 'Vision Books', 'West View, NJ', 'contact@visionbooks.example'),

(9, 'Spiderman Publishing', 'Brooklyn, NY', 'contact@spidermanpubl.example'),

(10, 'Winter Soldier Books', 'Brooklyn, NY', 'contact@wsbooks.example');


INSERT INTO Authors

(AuthorID, FirstName, LastName, Email)

VALUES

(1, 'Tony', 'Stark', 'tony.stark@example.com'),

(2, 'Steve', 'Rogers', 'steve.rogers@example.com'),

(3, 'Natasha', 'Romanoff', 'natasha.romanoff@example.com'),

(4, 'Bruce', 'Banner', 'bruce.banner@example.com'),

(5, 'Thor', 'Odinson', 'thor.odinson@example.com'),

(6, 'Clint', 'Barton', 'clint.barton@example.com'),

(7, 'Wanda', 'Maximoff', 'wanda.maximoff@example.com'),

(8, 'Peter', 'Parker', 'peter.parker@example.com'),

(9, 'James', 'Barnes', 'james.barnes@example.com'),

(10, 'Sam', 'Wilson', 'sam.wilson@example.com');


INSERT INTO Imprints

(ImprintID, ImprintName, Specialty, YearFounded, PublisherID)

VALUES

(1, 'Arc Reactor Books', 'Science Fiction', 2008, 1),

(2, 'Stark Industries Press', 'Technology', 2010, 1),

(3, 'Liberty Books', 'Historical Fiction', 2011, 2),

(4, 'Red Room Press', 'Thriller', 2010, 3),

(5, 'Gamma House', 'Science Fiction', 2008, 4),

(6, 'Asgardian Legends', 'Fantasy', 2011, 5),

(7, 'Arrowhead Books', 'Action', 2012, 6),

(8, 'Chaos Magic Press', 'Fantasy Romance', 2015, 7),

(9, 'Mind Stone Books', 'Science Fiction', 2015, 8),

(10, 'Web Slinger Press', 'Young Adult', 2016, 9);



INSERT INTO Editors

(EditorID, FirstName, LastName, Email, PublisherID)

VALUES

(1, 'Pepper', 'Potts', 'pepper.potts@example.com', 1),

(2, 'James', 'Rhodes', 'james.rhodes@example.com', 1),

(3, 'Peggy', 'Carter', 'peggy.carter@example.com', 2),

(4, 'Yelena', 'Belova', 'yelena.belova@example.com', 3),

(5, 'Betty', 'Ross', 'betty.ross@example.com', 4),

(6, 'Jane', 'Foster', 'jane.foster@example.com', 5),

(7, 'Kate', 'Bishop', 'kate.bishop@example.com', 6),

(8, 'Agatha', 'Harkness', 'agatha.harkness@example.com', 7),

(9, 'Monica', 'Rambeau', 'monica.rambeau@example.com', 8),

(10, 'May', 'Parker', 'may.parker@example.com', 9);


INSERT INTO Books

(BookID, Title, ISBN, Genre, Status, GoalPublicationDate, PublicationDate, ImprintID)

VALUES

(1, 'Iron Man', NULL, 'Science Fiction', 'In Progress', '2027-06-15', NULL, 1),

(2, 'Iron Man 2', NULL, 'Science Fiction', 'In Progress', '2027-09-21', NULL, 2),

(3, 'Captain America: The Winter Soldier', NULL, 'Action Thriller', 'Submitted', '2027-08-10', NULL, 3),

(4, 'Black Widow', NULL, 'Spy Thriller', 'Editing', '2027-04-20', NULL, 4),

(5, 'The Incredible Hulk', NULL, 'Science Fiction', 'Copyediting', '2027-03-16', NULL, 5),

(6, 'Thor', NULL, 'Fantasy', 'Proofreading', '2027-02-09', NULL, 6),

(7, 'Avengers: Age of Ultron', NULL, 'Action', 'Ready for Publication', '2027-01-19', NULL, 7),

(8, 'Avengers: Infinity War', NULL, 'Science Fiction', 'Published', '2026-10-13', '2026-10-13', 8),

(9, 'Iron Man 3', NULL, 'Science Fiction', 'In Progress', '2027-05-18', NULL, 9),

(10, 'Spider-Man: Homecoming', NULL, 'Action', 'In Progress', NULL, NULL, NULL);


INSERT INTO Writes

(AuthorID, BookID)

VALUES

(1, 1),

(1, 2),

(1, 5),

(1, 9),

(2, 3),

(3, 4),

(4, 5),

(5, 6),

(6, 7),

(7, 8),

(8, 10),

(9, 3),

(10, 3);


INSERT INTO Edits

(BookID, EditorID)

VALUES

(1, 1),

(1, 2),

(2, 1),

(2, 2),

(3, 3),

(4, 4),

(5, 5),

(6, 6),

(7, 7),

(8, 8),

(9, 9),

(10, 10),

(10, 1);


-- Populate Checkins

INSERT INTO Checkins

(CheckinID, CheckinDate, Purpose, Notes, Completed, BookID, EditorID)

VALUES

(1, '2026-11-15', 'Initial manuscript review', 'Discussed the origin of Iron Man.', TRUE, 1, 1),

(2, '2026-12-18', 'Chapter progress review', NULL, FALSE, 1, 1),

(3, '2027-01-08', 'Manuscript revision review', NULL, FALSE, 1, 2),

(4, '2026-11-20', 'Technical content review', 'Reviewed arc reactor concepts.', TRUE, 2, 2),

(5, '2026-12-21', 'First draft progress', NULL, FALSE, 2, 1),

(6, '2027-01-15', 'Technical accuracy review', NULL, FALSE, 2, 2),

(7, '2026-12-01', 'Story development discussion', 'Reviewed Extremis concepts.', TRUE, 9, 9),

(8, '2026-12-22', 'Manuscript progress review', NULL, FALSE, 9, 9),

(9, '2027-01-12', 'Draft milestone review', NULL, FALSE, 9, 9),

(10, '2026-12-28', 'Initial project discussion', NULL, FALSE, 10, 10),

(11, '2027-01-20', 'Publication planning', NULL, FALSE, 10, 1),

(12, '2027-02-03', 'Manuscript progress review', NULL, FALSE, 10, 10);

COMMIT;