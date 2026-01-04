#!/usr/bin/env python3
"""
Database creation script for Stock Dashboard
This will create the database and tables automatically
"""

import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
import os
from dotenv import load_dotenv

load_dotenv()

def create_database():
    """Create the stock_dashboard database if it doesn't exist"""
    
    # Database connection parameters
    DB_HOST = os.getenv('DB_HOST', 'localhost')
    DB_USER = os.getenv('DB_USER', 'postgres')
    DB_PASSWORD = os.getenv('DB_PASSWORD', 'faisal786')
    DB_PORT = os.getenv('DB_PORT', '5432')
    DB_NAME = os.getenv('DB_NAME', 'stock_dashboard')
    
    print("🔧 Setting up PostgreSQL database...")
    print(f"📍 Host: {DB_HOST}:{DB_PORT}")
    print(f"👤 User: {DB_USER}")
    print(f"🗄️  Database: {DB_NAME}")
    print()
    
    try:
        # Connect to PostgreSQL server (not to a specific database)
        print("🔌 Connecting to PostgreSQL server...")
        conn = psycopg2.connect(
            host=DB_HOST,
            user=DB_USER,
            password=DB_PASSWORD,
            port=DB_PORT
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()
        
        # Check if database exists
        cursor.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = %s", (DB_NAME,))
        exists = cursor.fetchone()
        
        if not exists:
            print(f"📦 Creating database '{DB_NAME}'...")
            cursor.execute(f'CREATE DATABASE "{DB_NAME}"')
            print("✅ Database created successfully!")
        else:
            print(f"✅ Database '{DB_NAME}' already exists!")
        
        cursor.close()
        conn.close()
        
        # Now connect to the specific database and create tables
        print("🏗️  Creating tables...")
        create_tables()
        
        print()
        print("🎉 Database setup completed successfully!")
        print("🚀 You can now run: python app.py")
        
    except psycopg2.Error as e:
        print(f"❌ Database error: {e}")
        print()
        print("💡 Troubleshooting tips:")
        print("1. Make sure PostgreSQL is running")
        print("2. Check your credentials in .env file")
        print("3. Ensure the user has database creation privileges")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return False
    
    return True

def create_tables():
    """Create the necessary tables"""
    from database import Database
    
    try:
        db = Database()
        db.create_tables()
        print("✅ Tables created successfully!")
        
        # Initialize with some demo companies
        companies = [
            ('RELIANCE', 'Reliance Industries Limited', 'Energy'),
            ('TCS', 'Tata Consultancy Services', 'Technology'),
            ('INFY', 'Infosys Limited', 'Technology'),
            ('HDFCBANK', 'HDFC Bank Limited', 'Banking'),
            ('ICICIBANK', 'ICICI Bank Limited', 'Banking'),
            ('HINDUNILVR', 'Hindustan Unilever Limited', 'FMCG'),
            ('ITC', 'ITC Limited', 'FMCG'),
            ('SBIN', 'State Bank of India', 'Banking'),
            ('BHARTIARTL', 'Bharti Airtel Limited', 'Telecom'),
            ('KOTAKBANK', 'Kotak Mahindra Bank Limited', 'Banking'),
            ('LT', 'Larsen & Toubro Limited', 'Infrastructure'),
            ('HCLTECH', 'HCL Technologies Limited', 'Technology'),
            ('WIPRO', 'Wipro Limited', 'Technology'),
            ('MARUTI', 'Maruti Suzuki India Limited', 'Automotive'),
            ('ASIANPAINT', 'Asian Paints Limited', 'Paints')
        ]
        
        print("📊 Adding sample companies...")
        for symbol, name, sector in companies:
            db.insert_company(symbol, name, sector)
        
        print("✅ Sample companies added!")
        
    except Exception as e:
        print(f"❌ Error creating tables: {e}")
        raise

if __name__ == "__main__":
    print("=" * 60)
    print("🏗️  Stock Dashboard Database Setup")
    print("=" * 60)
    print()
    
    success = create_database()
    
    if success:
        print()
        print("=" * 60)
        print("✅ Setup Complete! Next steps:")
        print("1. Run: python app.py (to start the API)")
        print("2. Run: cd ../frontend && npm start (to start frontend)")
        print("3. Open: http://localhost:3000")
        print("=" * 60)
    else:
        print()
        print("=" * 60)
        print("❌ Setup failed. Please check the error messages above.")
        print("=" * 60)