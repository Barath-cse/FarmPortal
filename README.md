# FarmPortal - Digital Farm Management System

A comprehensive web application for farmers to manage their agricultural activities, track expenses, monitor market prices, and generate performance reports.

## Features
- **Dashboard**: Real-time overview of crops, expenses, and local weather.
- **Crop Records**: Full lifecycle tracking of crops from planting to harvest.
- **Expense Tracking**: Detailed logging of all farm-related expenditures with category breakdown.
- **Fertilizer Logs**: Monitoring fertilizer usage and costs per crop.
- **Market Prices**: Keeping track of crop prices across different markets.
- **Reports**: Data-driven insights into farm profit/loss and performance analysis.

## Technology Stack
- **Frontend**: React.js, Vite, Axios, React Router.
- **Backend**: Node.js, Express, MongoDB, Mongoose.
- **Authentication**: JWT-based secure login and registration.
- **Styling**: Premium Dark Mode UI with Vanilla CSS.

## Getting Started
### Prerequisites
- Node.js installed.
- MongoDB running locally or a MongoDB Atlas URI.

### Backend Setup
1. `cd backend`
2. `npm install`
3. Create a `.env` file with `PORT`, `MONGO_URI`, and `JWT_SECRET`.
4. `npm run dev`

### Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Recent Improvements
- Implemented full CRUD (Create, Read, Update, Delete) for all modules.
- Enhanced Dashboard with a Weather Widget and improved stats.
- Added consistent date and currency formatting across the application.
- Optimized backend routes for better data aggregation.
