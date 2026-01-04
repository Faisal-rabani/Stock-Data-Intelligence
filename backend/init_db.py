#!/usr/bin/env python3
"""
Database initialization script
Run this script to create tables and populate initial data
"""

from database import Database
from data_collector import DataCollector
import sys

def main():
    print("Initializing Stock Dashboard Database...")
    
    try:
        # Initialize database
        db = Database()
        print("✓ Database connection established")
        
        # Create tables
        db.create_tables()
        print("✓ Database tables created")
        
        # Initialize data collector
        collector = DataCollector(db)
        print("✓ Data collector initialized")
        
        # Initialize companies
        collector.initialize_companies()
        print("✓ Companies initialized")
        
        # Ask user if they want to fetch initial data
        response = input("\nDo you want to fetch initial stock data? This may take a few minutes. (y/n): ")
        
        if response.lower() in ['y', 'yes']:
            print("\nFetching initial stock data...")
            success = collector.update_all_stocks()
            
            if success:
                print("✓ Initial data fetch completed successfully")
            else:
                print("⚠ Some stocks failed to update, but database is ready")
        else:
            print("Skipping initial data fetch. You can run /refresh-data API endpoint later.")
        
        print("\n🎉 Database initialization completed!")
        print("\nNext steps:")
        print("1. Update your .env file with correct database credentials")
        print("2. Start the Flask server: python app.py")
        print("3. Access the API at http://localhost:5000")
        
    except Exception as e:
        print(f"❌ Error during initialization: {str(e)}")
        print("\nPlease check:")
        print("1. PostgreSQL is running")
        print("2. Database credentials in .env file are correct")
        print("3. Database 'stock_dashboard' exists")
        sys.exit(1)

if __name__ == "__main__":
    main()