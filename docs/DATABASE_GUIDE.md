# Database Setup & Management

EduLMS uses MongoDB as its primary data store. You can choose between a local installation or a cloud-based Atlas cluster.

## Local MongoDB Setup

1.  **Install MongoDB**: Follow the [official instructions](https://www.mongodb.com/docs/manual/installation/) for your OS.
2.  **Start Service**: Ensure the MongoDB service is running (`mongod`).
3.  **Default URI**: `mongodb://localhost:27017/lms_faculty`

## MongoDB Atlas (Cloud) Setup

1.  Create a free account at [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas).
2.  Create a new Project and a free Shared Cluster.
3.  **Database Access**: Create a database user with read/write permissions.
4.  **Network Access**: Whitelist your IP address (or `0.0.0.0/0` for development, though less secure).
5.  **Connection String**: Get the connection string and update `MONGO_URI` in your `.env`.

## Using MongoDB Compass

[MongoDB Compass](https://www.mongodb.com/products/compass) is the GUI for MongoDB. It's highly recommended for viewing and managing data.

- Open Compass.
- Paste your connection string.
- Connect to see the `lms_faculty` database and its collections (Users, Courses, Assignments, etc.).

## Database Seeding

The project includes a seeder script to populate the database with sample data (departments, subjects, etc.).

**To seed the database:**
1. Open a terminal in the `backend` directory.
2. Run the following command:
   ```bash
   npm run seed
   ```
> [!CAUTION]
> Seeding usually clears existing data in the affected collections. Use it only for initial setup or in development.

## Data Models

Key collections in the database:
- `users`: Stores faculty and admin details.
- `departments`: Academic departments.
- `curriculums`: Subject matrices for different semesters.
- `courses`: Created course materials and modules.
- `assignments`: Student tasks and submissions.
- `assessments`: Quizzes and MCQs.
- `timetables`: Faculty schedules.
