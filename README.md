# Book Publisher Database Management System

## Project Overview
A full-stack web application designed to organize and manage the book publishing and editorial process. Developed as a course project for Introduction to Database Systems at Suffolk University.

## Features

### Author Dashboard
- View associated books and publication statuses.
- View books organized by goal publication date.
- View upcoming editorial check-ins.

### Editor Dashboard
- View assigned books.
- Update publication statuses.
- Modify goal publication dates.
- Schedule, reschedule, and complete editorial check-ins.

### Book Catalog
- Browse the complete book catalog.
- Search books by title.
- Filter books by publication status.
- View publication status statistics.

## Technologies Used
- Java 21
- Spring Boot
- Spring JDBC
- MySQL
- SQL
- HTML
- CSS
- JavaScript
- Apache Maven
- Visual Studio Code

## Database Design
The relational database contains six entity sets, seven relationships, eight relational tables, and 88 initial sample records.

The database is normalized to Boyce-Codd Normal Form (BCNF) under the identified functional dependencies.

### Database Tables
- Authors
- Books
- Editors
- Publishers
- Imprints
- Checkins
- Writes
- Edits

## Project Structure

    Book-Publisher-Database/
    ├── backend/
    │   ├── src/
    │   └── pom.xml
    ├── database/
    │   ├── schema.sql
    │   ├── data.sql
    │   └── queries.sql
    ├── .gitignore
    └── README.md

## Running the Application
1. Install Java 21, MySQL, and Apache Maven.
2. Execute database/schema.sql in MySQL.
3. Execute database/data.sql to populate the database.
4. Configure a MySQL application account with the required permissions.
5. Configure the database connection and set the DB_PASSWORD environment variable.
6. Navigate to the backend directory.
7. Run mvn spring-boot:run.
8. Open http://localhost:8080/ in a web browser.

## Design Inspiration
The application features an Avengers-inspired color palette and Marvel-themed fictional publishing data.

## Future Improvements
- User authentication and authorization.
- Manuscript uploads.
- Automated editorial check-in reminders.
- Expanded publishing management functionality.

## Author
Jada Pressat

Suffolk University

CMPSC F363 — Introduction to Database Systems

Fall 2026