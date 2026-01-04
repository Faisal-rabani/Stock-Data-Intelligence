import psycopg2
from psycopg2.extras import RealDictCursor
import os
from datetime import datetime
import pandas as pd

class Database:
    def __init__(self):
        self.connection_params = {
            'host': os.getenv('DB_HOST', 'localhost'),
            'database': os.getenv('DB_NAME', 'stock_dashboard'),
            'user': os.getenv('DB_USER', 'postgres'),
            'password': os.getenv('DB_PASSWORD', 'password'),
            'port': os.getenv('DB_PORT', '5432')
        }
    
    def get_connection(self):
        """Get database connection"""
        return psycopg2.connect(**self.connection_params)
    
    def create_tables(self):
        """Create necessary tables"""
        with self.get_connection() as conn:
            with conn.cursor() as cur:
                # Companies table
                cur.execute("""
                    CREATE TABLE IF NOT EXISTS companies (
                        id SERIAL PRIMARY KEY,
                        symbol VARCHAR(20) UNIQUE NOT NULL,
                        name VARCHAR(200) NOT NULL,
                        sector VARCHAR(100),
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                """)
                
                # Stock data table
                cur.execute("""
                    CREATE TABLE IF NOT EXISTS stock_data (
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
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        UNIQUE(symbol, date)
                    )
                """)
                
                # Create indexes for better performance
                cur.execute("CREATE INDEX IF NOT EXISTS idx_stock_symbol ON stock_data(symbol)")
                cur.execute("CREATE INDEX IF NOT EXISTS idx_stock_date ON stock_data(date)")
                cur.execute("CREATE INDEX IF NOT EXISTS idx_stock_symbol_date ON stock_data(symbol, date)")
                
                conn.commit()
    
    def insert_company(self, symbol, name, sector=None):
        """Insert a new company"""
        with self.get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    INSERT INTO companies (symbol, name, sector) 
                    VALUES (%s, %s, %s) 
                    ON CONFLICT (symbol) DO NOTHING
                """, (symbol, name, sector))
                conn.commit()
    
    def insert_stock_data(self, data_list):
        """Insert stock data in batch"""
        with self.get_connection() as conn:
            with conn.cursor() as cur:
                cur.executemany("""
                    INSERT INTO stock_data 
                    (symbol, date, open_price, high_price, low_price, close_price, 
                     volume, daily_return, moving_avg_7, volatility_score)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    ON CONFLICT (symbol, date) DO UPDATE SET
                        open_price = EXCLUDED.open_price,
                        high_price = EXCLUDED.high_price,
                        low_price = EXCLUDED.low_price,
                        close_price = EXCLUDED.close_price,
                        volume = EXCLUDED.volume,
                        daily_return = EXCLUDED.daily_return,
                        moving_avg_7 = EXCLUDED.moving_avg_7,
                        volatility_score = EXCLUDED.volatility_score
                """, data_list)
                conn.commit()
    
    def get_companies(self):
        """Get all companies"""
        with self.get_connection() as conn:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute("SELECT symbol, name, sector FROM companies ORDER BY name")
                return [dict(row) for row in cur.fetchall()]
    
    def get_stock_data(self, symbol, start_date, end_date):
        """Get stock data for a symbol within date range"""
        with self.get_connection() as conn:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute("""
                    SELECT date, open_price, high_price, low_price, close_price, 
                           volume, daily_return, moving_avg_7, volatility_score
                    FROM stock_data 
                    WHERE symbol = %s AND date BETWEEN %s AND %s
                    ORDER BY date DESC
                """, (symbol, start_date, end_date))
                
                results = cur.fetchall()
                return [dict(row) for row in results]
    
    def get_latest_date(self, symbol):
        """Get the latest date for which we have data for a symbol"""
        with self.get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT MAX(date) FROM stock_data WHERE symbol = %s
                """, (symbol,))
                result = cur.fetchone()
                return result[0] if result[0] else None