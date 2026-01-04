# Stock Data Intelligence Dashboard

🚀 **Live Demo**: [GitHub Repository](https://github.com/Faisal-rabani/Stock-Data-Intelligence.git)

A comprehensive financial data platform built with React frontend, Flask backend, and PostgreSQL database for real-time stock market analysis and insights.

## 🌟 Features

- **Real-time Stock Data Analysis** with interactive charts
- **Advanced Analytics** including volatility scoring and correlation analysis
- **AI-Powered Predictions** with confidence intervals
- **Stock Comparison Tools** for performance analysis
- **Market Overview Dashboard** with top performers tracking
- **Professional UI/UX** with responsive design
- **PostgreSQL Database** for reliable data persistence
- **REST API Architecture** with comprehensive endpoints

## 🛠️ Tech Stack

**Backend:**
- Python 3.8+ with Flask framework
- PostgreSQL database with optimized queries
- Real-time data processing and analytics
- RESTful API design with CORS support

**Frontend:**
- React 18 with modern hooks
- Chart.js for interactive visualizations
- Bootstrap 5 for responsive design
- Axios for API communication

**Database:**
- PostgreSQL with proper indexing
- 15 Indian stock companies
- 90+ days of realistic trading data
- Calculated metrics (returns, volatility, moving averages)

## 🚀 Quick Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- PostgreSQL 12+ running on localhost:5432

### One-Command Setup:
```bash
# Clone the repository
git clone https://github.com/Faisal-rabani/Stock-Data-Intelligence.git
cd Stock-Data-Intelligence

# Backend setup
cd backend
pip install -r requirements.txt
python setup_complete.py

# Frontend setup (in another terminal)
cd frontend
npm install
npm start
```

### Manual Setup:

#### 1. Backend Setup
```bash
cd backend

# Install dependencies
pip install Flask Flask-CORS psycopg2-binary python-dotenv

# Create database and populate data
python create_database.py
python populate_data.py

# Start API server
python simple_app.py
```

#### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

## 🌐 Access Points

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health
- **GitHub Repository**: https://github.com/Faisal-rabani/Stock-Data-Intelligence.git

## 📊 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/companies` | GET | List all available companies |
| `/data/{symbol}` | GET | Get 30 days of stock data |
| `/summary/{symbol}` | GET | Get 52-week high/low/average |
| `/compare?symbol1=X&symbol2=Y` | GET | Compare two stocks |
| `/top-performers?days=30` | GET | Get top gainers/losers |
| `/health` | GET | API health status |

## 🏗️ Database Schema

### Companies Table
```sql
CREATE TABLE companies (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    sector VARCHAR(100)
);
```

### Stock Data Table
```sql
CREATE TABLE stock_data (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(20) NOT NULL,
    date DATE NOT NULL,
    open_price DECIMAL(10,2),
    high_price DECIMAL(10,2),
    low_price DECIMAL(10,2),
    close_price DECIMAL(10,2),
    volume BIGINT,
    daily_return DECIMAL(8,4),
    moving_avg_7 DECIMAL(10,2),
    volatility_score DECIMAL(8,4),
    UNIQUE(symbol, date)
);
```

## 🎯 Advanced Features

### 📈 Dashboard Components
- **Market Overview**: Real-time statistics and market sentiment
- **Interactive Charts**: Price movements with technical indicators
- **Top Performers**: Dynamic gainers/losers tracking
- **Advanced Filters**: Multi-dimensional data filtering
- **Stock Comparison**: Side-by-side performance analysis

### 🤖 AI & Analytics
- **Price Predictions**: Mock ML models with confidence scoring
- **Volatility Analysis**: Risk assessment and scoring
- **Correlation Matrix**: Inter-stock relationship analysis
- **Market Sentiment**: Bullish/bearish indicators
- **Technical Indicators**: Moving averages, daily returns

### 🎨 UI/UX Features
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Interactive Charts**: Hover effects and real-time updates
- **Professional Styling**: Modern gradients and animations
- **Intuitive Navigation**: Tabbed interface with quick actions
- **Loading States**: Smooth user experience with spinners

## 📁 Project Structure

```
Stock-Data-Intelligence/
├── backend/
│   ├── simple_app.py          # Main Flask application
│   ├── database.py            # PostgreSQL database operations
│   ├── create_database.py     # Database setup script
│   ├── populate_data.py       # Data population script
│   ├── setup_complete.py      # One-command setup
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── Dashboard.js
│   │   │   ├── EnhancedDashboard.js
│   │   │   ├── StockChart.js
│   │   │   ├── Compare.js
│   │   │   ├── StockDetail.js
│   │   │   ├── MarketOverview.js
│   │   │   ├── TopPerformers.js
│   │   │   ├── PredictionChart.js
│   │   │   └── AdvancedFilters.js
│   │   ├── services/
│   │   │   └── api.js         # API service layer
│   │   ├── App.js             # Main React app
│   │   └── App.css            # Styling
│   ├── package.json           # Node.js dependencies
│   └── public/
└── README.md                  # This file
```

## 🔧 Configuration

### Database Configuration (.env)
```env
DB_HOST=localhost
DB_NAME=stock_dashboard
DB_USER=postgres
DB_PASSWORD=your_password
DB_PORT=5432
```

### Environment Variables
- `DB_HOST`: PostgreSQL host (default: localhost)
- `DB_NAME`: Database name (default: stock_dashboard)
- `DB_USER`: Database user (default: postgres)
- `DB_PASSWORD`: Database password
- `DB_PORT`: Database port (default: 5432)

## 📊 Sample Data

The application includes realistic sample data for 15 major Indian companies:
- **Technology**: TCS, Infosys, HCL Tech, Wipro
- **Banking**: HDFC Bank, ICICI Bank, SBI, Kotak Bank
- **Energy**: Reliance Industries
- **FMCG**: Hindustan Unilever, ITC
- **Automotive**: Maruti Suzuki
- **Telecom**: Bharti Airtel
- **Infrastructure**: L&T
- **Paints**: Asian Paints

Each company has 90 days of realistic trading data with:
- Daily OHLC prices
- Trading volumes
- Calculated returns and moving averages
- Volatility scores

## 🚀 Deployment

### Backend Deployment
- **Heroku**: Ready for deployment with Procfile
- **Railway**: PostgreSQL and Flask compatible
- **DigitalOcean**: App Platform ready

### Frontend Deployment
- **Vercel**: Optimized for React applications
- **Netlify**: Static site deployment
- **GitHub Pages**: Direct from repository

## 🧪 Testing

### API Testing
```bash
# Test health endpoint
curl http://localhost:5000/health

# Test companies endpoint
curl http://localhost:5000/companies

# Test stock data
curl http://localhost:5000/data/RELIANCE
```

### Frontend Testing
- Navigate to http://localhost:3000
- Test company selection and chart rendering
- Verify API connectivity and data loading

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is created for educational and internship demonstration purposes.

## 👨‍💻 Author

**Faisal Rabani**
- GitHub: [@Faisal-rabani](https://github.com/Faisal-rabani)
- Repository: [Stock-Data-Intelligence](https://github.com/Faisal-rabani/Stock-Data-Intelligence.git)

## 🙏 Acknowledgments

- Built as part of internship assignment for Jarnox
- Demonstrates full-stack development skills
- Showcases modern web development practices
- Implements real-world financial data analysis

---

⭐ **Star this repository if you found it helpful!**