CREATE DATABASE IF NOT EXISTS BookPublisherDB;

USE BookPublisherDB;

CREATE TABLE IF NOT EXISTS Publishers(

    PublisherID INT AUTO_INCREMENT,

    PublisherName VARCHAR(150) NOT NULL,

    Location VARCHAR(150) NOT NULL,

    Email VARCHAR(255) NOT NULL,

    PRIMARY KEY (PublisherID)

);

CREATE TABLE IF NOT EXISTS Authors(

    AuthorID INT AUTO_INCREMENT,

    FirstName VARCHAR(100) NOT NULL,

    LastName VARCHAR(100) NOT NULL,

    Email VARCHAR(255)  NOT NULL,

    PRIMARY KEY(AuthorID)

);

CREATE TABLE IF NOT EXISTS Imprints(

    ImprintID INT AUTO_INCREMENT,

    ImprintName VARCHAR(150) NOT NULL,

    Specialty VARCHAR(100) NOT NULL,

    YearFounded SMALLINT UNSIGNED NOT NULL,

    PublisherID INT NOT NULL,

    PRIMARY KEY (ImprintID),

    FOREIGN KEY(PublisherID)

        REFERENCES Publishers(PublisherID)

);

CREATE TABLE IF NOT EXISTS Editors(

    EditorID INT AUTO_INCREMENT,

    FirstName VARCHAR(100) NOT NULL,

    LastName VARCHAR(100) NOT NULL,

    Email VARCHAR(255)  NOT NULL,

    PublisherID INT NOT NULL,

    PRIMARY KEY (EditorID),

    FOREIGN KEY(PublisherID)

        REFERENCES Publishers(PublisherID)

);

CREATE TABLE IF NOT EXISTS Books(

    BookID INT AUTO_INCREMENT,

    Title VARCHAR(255)  NOT NULL,

    ISBN VARCHAR (17),

    Genre VARCHAR(100) NOT NULL,

    Status VARCHAR(30) NOT NULL DEFAULT 'In Progress',

    GoalPublicationDate DATE,

    PublicationDate DATE,

    ImprintID INT,

    PRIMARY KEY (BookID),

    FOREIGN KEY(ImprintID)

        REFERENCES Imprints(ImprintID),


    CHECK (Status IN(

    'In Progress',
        
    'Submitted',
        
    'Editing',
        
    'Copyediting',
        
    'Proofreading',
        
    'Ready for Publication',
        
    'Published'

    ))

);

CREATE TABLE IF NOT EXISTS Checkins(

    CheckinID INT AUTO_INCREMENT,

    CheckinDate DATE NOT NULL,

    Purpose VARCHAR(255) NOT NULL,

    Notes TEXT,

    Completed BOOLEAN NOT NULL DEFAULT FALSE,

    BookID INT NOT NULL,

    EditorID INT NOT NULL,

    PRIMARY KEY (CheckinID),

    FOREIGN KEY (BookID)

        REFERENCES Books(BookID),

    FOREIGN KEY (EditorID)

        REFERENCES Editors(EditorID),

    CHECK (Completed IN (0, 1))

);

CREATE TABLE IF NOT EXISTS Writes(

    AuthorID INT NOT NULL,

    BookID INT NOT NULL,

    PRIMARY KEY (AuthorID, BookID),

    FOREIGN KEY (AuthorID)

         REFERENCES Authors(AuthorID),

    FOREIGN KEY (BookID)

        REFERENCES Books(BookID)

);

CREATE TABLE IF NOT EXISTS Edits(

    BookID INT NOT NULL,

    EditorID INT NOT NULL,

    PRIMARY KEY(BookID, EditorID),

    FOREIGN KEY (BookID)

        REFERENCES Books(BookID),

    FOREIGN KEY (EditorID)

    REFERENCES Editors(EditorID)

);
