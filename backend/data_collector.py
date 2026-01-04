import yfinance as yf
import pandas as pd
from datetime import datetime, timedelta
import numpy as np

class DataCollector:
    def __init__(self, database):
        self.db = database
        # Indian stock symbols with .NS suffix for NSE
        self.indian_stocks = {
            'RELIANCE.NS': 'Reliance Industries Limited',
            'TCS.NS': 'Tata Consultancy Services',
            'INFY.NS': 'Infosys Limited',
            'HDFCBANK.NS': 'HDFC Bank Limited',
            'ICICIBANK.NS': 'ICICI Bank Limited',
            'HINDUNILVR.NS': 'Hindustan Unilever Limited',
            'ITC.NS': 'ITC Limited',
            'SBIN.NS': 'State Bank of India',
            'BHARTIARTL.NS': 'Bharti Airtel Limited',
            'KOTAKBANK.NS': 'Kotak Mahindra Bank Limited',
            'LT.NS': 'Larsen & Toubro Limited',
            'HCLTECH.NS': 'HCL Technologies Limited',
            'WIPRO.NS': 'Wipro Limited',
            'MARUTI.NS': 'Maruti Suzuki India Limited',
            'ASIANPAINT.NS': 'Asian Paints Limited'
        }
    
    def initialize_companies(self):
        """Initialize companies in database"""
        for symbol, name in self.indian_stocks.items():
            # Remove .NS suffix for database storage
            clean_symbol = symbol.replace('.NS', '')
            self.db.insert_company(clean_symbol, name, 'Indian Stock')
    
    def fetch_stock_data(self, symbol, period='1y'):
        """Fetch stock data from yfinance"""
        try:
            # Add .NS suffix for yfinance API
            yf_symbol = f"{symbol}.NS" if not symbol.endswith('.NS') else symbol
            
            stock = yf.Ticker(yf_symbol)
            data = stock.history(period=period)
            
            if data.empty:
                print(f"No data found for {symbol}")
                return None
            
            # Reset index to get date as column
            data = data.reset_index()
            
            # Clean symbol for database
            clean_symbol = symbol.replace('.NS', '')
            
            # Calculate metrics
            data = self.calculate_metrics(data, clean_symbol)
            
            return data
            
        except Exception as e:
            print(f"Error fetching data for {symbol}: {str(e)}")
            return None
    
    def calculate_metrics(self, data, symbol):
        """Calculate additional metrics"""
        # Daily return
        data['daily_return'] = (data['Close'] - data['Open']) / data['Open']
        
        # 7-day moving average
        data['moving_avg_7'] = data['Close'].rolling(window=7).mean()
        
        # Volatility score (rolling 30-day standard deviation of returns)
        data['price_change'] = data['Close'].pct_change()
        data['volatility_score'] = data['price_change'].rolling(window=30).std()
        
        # Add symbol column
        data['symbol'] = symbol
        
        return data
    
    def prepare_data_for_db(self, data):
        """Prepare data for database insertion"""
        db_data = []
        
        for _, row in data.iterrows():
            db_row = (
                row['symbol'],
                row['Date'].date(),
                float(row['Open']) if pd.notna(row['Open']) else None,
                float(row['High']) if pd.notna(row['High']) else None,
                float(row['Low']) if pd.notna(row['Low']) else None,
                float(row['Close']) if pd.notna(row['Close']) else None,
                int(row['Volume']) if pd.notna(row['Volume']) else None,
                float(row['daily_return']) if pd.notna(row['daily_return']) else None,
                float(row['moving_avg_7']) if pd.notna(row['moving_avg_7']) else None,
                float(row['volatility_score']) if pd.notna(row['volatility_score']) else None
            )
            db_data.append(db_row)
        
        return db_data
    
    def update_stock_data(self, symbol):
        """Update stock data for a specific symbol"""
        try:
            # Get latest date from database
            latest_date = self.db.get_latest_date(symbol)
            
            # Determine period based on latest date
            if latest_date:
                days_diff = (datetime.now().date() - latest_date).days
                if days_diff <= 1:
                    print(f"Data for {symbol} is up to date")
                    return True
                period = f"{min(days_diff + 10, 365)}d"  # Fetch a bit more than needed
            else:
                period = '1y'  # Fetch full year if no data exists
            
            # Fetch data
            data = self.fetch_stock_data(symbol, period)
            
            if data is None or data.empty:
                return False
            
            # Prepare and insert data
            db_data = self.prepare_data_for_db(data)
            self.db.insert_stock_data(db_data)
            
            print(f"Updated {len(db_data)} records for {symbol}")
            return True
            
        except Exception as e:
            print(f"Error updating {symbol}: {str(e)}")
            return False
    
    def update_all_stocks(self):
        """Update data for all stocks"""
        print("Starting data update for all stocks...")
        
        # Initialize companies first
        self.initialize_companies()
        
        success_count = 0
        total_count = len(self.indian_stocks)
        
        for symbol in self.indian_stocks.keys():
            clean_symbol = symbol.replace('.NS', '')
            if self.update_stock_data(clean_symbol):
                success_count += 1
        
        print(f"Data update completed: {success_count}/{total_count} stocks updated successfully")
        return success_count == total_count