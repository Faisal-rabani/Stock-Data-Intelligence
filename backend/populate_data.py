#!/usr/bin/env python3
"""
Populate database with sample stock data
This creates realistic demo data without needing external APIs
"""

import random
from datetime import datetime, timedelta
from database import Database

def generate_realistic_stock_data(symbol, base_price, days=90):
    """Generate realistic stock data for a symbol"""
    
    data = []
    current_price = base_price
    
    for i in range(days):
        date = (datetime.now() - timedelta(days=i)).date()
        
        # Generate realistic price movements
        # Trend component (slight upward bias)
        trend = random.uniform(-0.001, 0.002)
        
        # Random walk component
        random_change = random.uniform(-0.03, 0.03)
        
        # Volatility (some stocks are more volatile)
        volatility_multiplier = {
            'RELIANCE': 1.2,
            'TCS': 0.8,
            'INFY': 0.9,
            'HDFCBANK': 1.1,
            'ICICIBANK': 1.3,
            'HINDUNILVR': 0.7,
            'ITC': 1.0,
            'SBIN': 1.4,
            'BHARTIARTL': 1.1,
            'KOTAKBANK': 1.2,
            'LT': 1.3,
            'HCLTECH': 1.0,
            'WIPRO': 1.1,
            'MARUTI': 1.5,
            'ASIANPAINT': 0.9
        }.get(symbol, 1.0)
        
        daily_change = (trend + random_change) * volatility_multiplier
        
        # Calculate prices
        open_price = current_price
        close_price = open_price * (1 + daily_change)
        
        # High and low based on intraday volatility
        intraday_volatility = abs(daily_change) * random.uniform(1.2, 2.0)
        high_price = max(open_price, close_price) * (1 + intraday_volatility/2)
        low_price = min(open_price, close_price) * (1 - intraday_volatility/2)
        
        # Volume (higher volume on higher volatility days)
        base_volume = {
            'RELIANCE': 1500000,
            'TCS': 800000,
            'INFY': 1200000,
            'HDFCBANK': 2000000,
            'ICICIBANK': 1800000,
            'HINDUNILVR': 600000,
            'ITC': 2500000,
            'SBIN': 3000000,
            'BHARTIARTL': 1000000,
            'KOTAKBANK': 700000,
            'LT': 900000,
            'HCLTECH': 1100000,
            'WIPRO': 1300000,
            'MARUTI': 500000,
            'ASIANPAINT': 400000
        }.get(symbol, 1000000)
        
        volume_multiplier = 1 + abs(daily_change) * 5  # Higher volume on volatile days
        volume = int(base_volume * volume_multiplier * random.uniform(0.5, 1.5))
        
        # Calculate metrics
        daily_return = (close_price - open_price) / open_price
        
        # Moving average (simplified)
        if len(data) >= 7:
            recent_closes = [d[5] for d in data[:7]]  # Last 7 close prices
            moving_avg_7 = sum(recent_closes) / len(recent_closes)
        else:
            moving_avg_7 = close_price
        
        # Volatility score (rolling standard deviation approximation)
        if len(data) >= 30:
            recent_returns = [d[7] for d in data[:30]]  # Last 30 daily returns
            volatility_score = (sum([(r - sum(recent_returns)/len(recent_returns))**2 for r in recent_returns]) / len(recent_returns))**0.5
        else:
            volatility_score = abs(daily_change)
        
        # Store data (symbol, date, open, high, low, close, volume, daily_return, moving_avg_7, volatility_score)
        record = (
            symbol,
            date,
            round(open_price, 2),
            round(high_price, 2),
            round(low_price, 2),
            round(close_price, 2),
            volume,
            round(daily_return, 4),
            round(moving_avg_7, 2),
            round(volatility_score, 4)
        )
        
        data.append(record)
        current_price = close_price
    
    return data

def populate_database():
    """Populate database with stock data"""
    
    print("📊 Populating database with stock data...")
    
    # Base prices for different stocks (approximate current prices)
    base_prices = {
        'RELIANCE': 2850,
        'TCS': 3650,
        'INFY': 1450,
        'HDFCBANK': 1650,
        'ICICIBANK': 950,
        'HINDUNILVR': 2450,
        'ITC': 450,
        'SBIN': 550,
        'BHARTIARTL': 850,
        'KOTAKBANK': 1750,
        'LT': 2250,
        'HCLTECH': 1250,
        'WIPRO': 450,
        'MARUTI': 10500,
        'ASIANPAINT': 3250
    }
    
    try:
        db = Database()
        
        for symbol, base_price in base_prices.items():
            print(f"📈 Generating data for {symbol}...")
            
            # Generate 90 days of data
            stock_data = generate_realistic_stock_data(symbol, base_price, 90)
            
            # Insert data in batches
            db.insert_stock_data(stock_data)
            
            print(f"✅ Added {len(stock_data)} records for {symbol}")
        
        print()
        print("🎉 Database populated successfully!")
        print(f"📊 Total records: {len(base_prices) * 90}")
        print()
        print("🚀 Ready to start the API server!")
        
    except Exception as e:
        print(f"❌ Error populating database: {e}")
        raise

if __name__ == "__main__":
    print("=" * 60)
    print("📊 Stock Dashboard Data Population")
    print("=" * 60)
    print()
    
    populate_database()
    
    print("=" * 60)
    print("✅ Data population complete!")
    print("Next: Run 'python app.py' to start the API server")
    print("=" * 60)