
# Virtual Event Management Platform Backend

This is a Node.js backend for managing virtual events, supporting user registration, authentication, event scheduling, and participant management using in-memory storage.

## Features
- Secure user registration and login (bcrypt, JWT)
- User roles: organizer and attendee
- Event CRUD (organizer only)
- Event registration for attendees
- Email notifications on registration (Nodemailer)

## Quick Start
1. Install dependencies:
	 ```sh
	 npm install
	 ```
2. Create a `.env` file in the root directory:
	 ```env
	 PORT=3000
	 JWT_SECRET=your_jwt_secret_here
	 EMAIL_USER=your_email@gmail.com
	 EMAIL_PASS=your_email_password
	 ```
3. Start the server:
	 ```sh
	 node index.js
	 ```

## API Endpoints
| Method | Endpoint                | Description                       |
|--------|-------------------------|-----------------------------------|
| POST   | /register               | Register new user                 |
| POST   | /login                  | Login and get JWT                 |
| GET    | /events                 | List all events (auth required)   |
| POST   | /events                 | Create event (organizer only)     |
| PUT    | /events/:id             | Update event (organizer only)     |
| DELETE | /events/:id             | Delete event (organizer only)     |
| POST   | /events/:id/register    | Register for an event             |

## Project Structure
```
src/
	controllers/
		eventController.js
		userController.js
	middleware/
		auth.js
	models/
		event.js
		user.js
	routes/
		event.js
		user.js
	utils/
		email.js
	app.js
index.js
```

## Notes
- All data is stored in-memory and resets on server restart.


---
**virtual-event-management-airtribe**