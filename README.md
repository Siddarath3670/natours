# Natours API

Natours is a RESTful API server for managing tours, users, reviews, and bookings—built as part of a learning project.

## Features

- User authentication and authorization
- CRUD operations for tours, users, reviews, and bookings
- Advanced filtering, sorting, and pagination
- Image uploading and processing
- API security (rate limiting, data sanitization, etc.)
- Geospatial queries for locating tours near you

## Technologies Used

- Node.js
- Express.js
- MongoDB & Mongoose
- JWT for authentication
- Multer & Sharp for image upload/processing

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/)
- [MongoDB](https://www.mongodb.com/)

### Installation

1. Clone the repository:
    ```bash
    git clone https://github.com/yourusername/natours.git
    cd natours
    ```

2. Install dependencies:
    ```bash
    npm install
    ```

3. Set up your environment variables

    Copy `.env.example` to `.env` and adjust the settings:

    ```bash
    cp .env.example .env
    ```

    Update values as needed for your local development.

4. Start MongoDB locally or use a cloud provider (e.g., Atlas).

5. Start the development server:
    ```bash
    npm run dev
    ```

## API Documentation

API endpoints are available via [Postman collection](link-to-your-postman-collection) or see `/api/docs` (if enabled).

Sample endpoints:
- `GET /api/v1/tours` - List all tours
- `POST /api/v1/users/login` - User login
- `POST /api/v1/reviews` - Create a new review

## Contributing

Contributions welcome! Please open an issue or submit a Pull Request.

## License

This project is licensed under the MIT License.

## Author

[Siddarath3670](https://github.com/Siddarath3670)
