# 🚀 Complete Setup Guide - Stock Data Intelligence Dashboard

This guide will help you set up the Stock Data Intelligence Dashboard on your local machine.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.8+** ([Download here](https://www.python.org/downloads/))
- **Node.js 16+** ([Download here](https://nodejs.org/))
- **PostgreSQL 12+** ([Download here](https://www.postgresql.org/download/))
- **Git** ([Download here](https://git-scm.com/downloads))

## 🔧 Step-by-Step Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/Faisal-rabani/Stock-Data-Intelligence.git
cd Stock-Data-Intelligence
```

### Step 2: PostgreSQL Setup

1. **Start PostgreSQL service**
   - Windows: Start PostgreSQL from Services or pgAdmin
   - Mac: `brew services start postgresql`
   - Linux: `sudo systemctl start postgresql`

2. **Create database user (if needed)**
   ```sql
   -- Connect to PostgreSQL as superuser
   CREATE USER postgres WITH PASSWORD 'your_password';
   ALTER USER postgres CREATEDB;
   ```

### Step 3: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install Flask Flask-CORS psycopg2-binary python-dotenv

# Copy environment file and configure
cp .env.example .env
# Edit .env file with your PostgreSQL password

# Create database and populate data
python create_database.py
python populate_data.py

# Start the API server
python simple_app.py
```

**Expected Output:**
```
🚀 Starting Stock Dashboard API...
📊 Using PostgreSQL database
🌐 API available at: http://localhost:5000
```

### Step 4: Frontend Setup (New Terminal)

```bash
# Navigate to frontend directory
cd frontend

# Install Node.js dependencies
npm install

# Start the React development server
npm start
```

**Expected Output:**
```
Compiled successfully!
Local:            http://localhost:3000
```

### Step 5: Verify Setup

1. **Backend Health Check**: http://localhost:5000/health
2. **Frontend Dashboard**: http://localhost:3000
3. **API Endpoints**: http://localhost:5000/companies

## 🎯 One-Command Setup (Alternative)

If you prefer automated setup:

```bash
cd backend
python setup_complete.py
```

This will:
- Create the database
- Set up tables
- Populate with sample data
- Start the API server

## 🔍 Troubleshooting

### Common Issues and Solutions

#### 1. PostgreSQL Connection Error
```
Error: could not connect to server
```
**Solution:**
- Ensure PostgreSQL is running
- Check credentials in `.env` file
- Verify PostgreSQL is listening on port 5432

#### 2. Python Module Not Found
```
ModuleNotFoundError: No module named 'psycopg2'
```
**Solution:**
```bash
pip install psycopg2-binary
```

#### 3. Database Does Not Exist
```
Error: database "stock_dashboard" does not exist
```
**Solution:**
```bash
python create_database.py
```

#### 4. No Stock Data
```
Error: No data found for symbol
```
**Solution:**
```bash
python populate_data.py
```

#### 5. Frontend API Connection Error
```
Error: Network Error
```
**Solution:**
- Ensure backend is running on port 5000
- Check CORS configuration
- Verify API endpoints are accessible

#### 6. Port Already in Use
```
Error: Port 5000 is already in use
```
**Solution:**
- Kill existing process: `lsof -ti:5000 | xargs kill -9`
- Or change port in `simple_app.py`

## 📊 Verification Checklist

After setup, verify these work:

- [ ] Backend API health check: http://localhost:5000/health
- [ ] Companies endpoint: http://localhost:5000/companies
- [ ] Frontend loads: http://localhost:3000
- [ ] Can select companies from sidebar
- [ ] Charts display stock data
- [ ] Stock comparison works
- [ ] Top performers load

## 🗄️ Database Information

**Database Name:** `stock_dashboard`
**Tables Created:**
- `companies` (15 Indian stock companies)
- `stock_data` (1,350+ records with 90 days of data)

**Sample Companies:**
- RELIANCE, TCS, INFY, HDFCBANK, ICICIBANK
- HINDUNILVR, ITC, SBIN, BHARTIARTL, KOTAKBANK
- LT, HCLTECH, WIPRO, MARUTI, ASIANPAINT

## 🚀 Development Mode

For development, you can run both servers simultaneously:

**Terminal 1 (Backend):**
```bash
cd backend
python simple_app.py
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm start
```

## 📱 Access Points

Once everything is running:

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/health
- **GitHub Repository**: https://github.com/Faisal-rabani/Stock-Data-Intelligence.git

## 🎉 Success!

If you see the dashboard with stock charts and can interact with the interface, congratulations! Your Stock Data Intelligence Dashboard is now running successfully.

## 📞 Support

If you encounter any issues:

1. Check this troubleshooting guide
2. Verify all prerequisites are installed
3. Ensure PostgreSQL is running and accessible
4. Check the console logs for specific error messages

---

**Happy Coding!** 🚀