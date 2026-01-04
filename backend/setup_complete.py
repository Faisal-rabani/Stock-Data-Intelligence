#!/usr/bin/env python3
"""
Complete setup script for Stock Dashboard
This will:
1. Create the PostgreSQL database
2. Create tables
3. Populate with sample data
4. Start the API server
"""

import sys
import os

def main():
    print("=" * 70)
    print("🚀 Stock Data Intelligence Dashboard - Complete Setup")
    print("=" * 70)
    print()
    print("This script will:")
    print("✅ Create PostgreSQL database 'stock_dashboard'")
    print("✅ Create all necessary tables")
    print("✅ Populate with 90 days of realistic stock data")
    print("✅ Start the Flask API server")
    print()
    
    # Check if user wants to continue
    response = input("Continue with setup? (y/n): ").lower().strip()
    if response not in ['y', 'yes']:
        print("Setup cancelled.")
        return
    
    print()
    print("🔧 Step 1: Creating database and tables...")
    try:
        from create_database import create_database
        if not create_database():
            print("❌ Database setup failed!")
            return
    except Exception as e:
        print(f"❌ Error in database setup: {e}")
        return
    
    print()
    print("📊 Step 2: Populating with stock data...")
    try:
        from populate_data import populate_database
        populate_database()
    except Exception as e:
        print(f"❌ Error populating data: {e}")
        return
    
    print()
    print("🚀 Step 3: Starting API server...")
    print("=" * 70)
    print("✅ Setup Complete!")
    print()
    print("🌐 API Server: http://localhost:5000")
    print("🖥️  Frontend: http://localhost:3000 (run 'npm start' in frontend folder)")
    print()
    print("💡 Keep this terminal open for the API server")
    print("💡 Open another terminal for the frontend")
    print("=" * 70)
    print()
    
    # Start the Flask app
    try:
        from app import app
        app.run(debug=True, host='0.0.0.0', port=5000)
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"❌ Error starting server: {e}")

if __name__ == "__main__":
    main()