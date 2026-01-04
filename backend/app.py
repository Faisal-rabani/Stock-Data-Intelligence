from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
from database import Database
from data_collector import DataCollector
from analytics import Analytics

load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize components
db = Database()
collector = DataCollector(db)
analytics = Analytics(db)

@app.route('/companies', methods=['GET'])
def get_companies():
    """Get list of all available companies"""
    try:
        companies = db.get_companies()
        return jsonify({
            'success': True,
            'data': companies
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/data/<symbol>', methods=['GET'])
def get_stock_data(symbol):
    """Get last 30 days of stock data for a symbol"""
    try:
        end_date = datetime.now()
        start_date = end_date - timedelta(days=30)
        
        data = db.get_stock_data(symbol, start_date, end_date)
        
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data found for symbol'
            }), 404
            
        return jsonify({
            'success': True,
            'data': data,
            'symbol': symbol
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/summary/<symbol>', methods=['GET'])
def get_summary(symbol):
    """Get 52-week high, low, and average close for a symbol"""
    try:
        summary = analytics.get_52_week_summary(symbol)
        
        if not summary:
            return jsonify({
                'success': False,
                'error': 'No data found for symbol'
            }), 404
            
        return jsonify({
            'success': True,
            'data': summary,
            'symbol': symbol
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/compare', methods=['GET'])
def compare_stocks():
    """Compare performance of two stocks"""
    try:
        symbol1 = request.args.get('symbol1')
        symbol2 = request.args.get('symbol2')
        
        if not symbol1 or not symbol2:
            return jsonify({
                'success': False,
                'error': 'Both symbol1 and symbol2 parameters are required'
            }), 400
            
        comparison = analytics.compare_stocks(symbol1, symbol2)
        
        return jsonify({
            'success': True,
            'data': comparison
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/refresh-data', methods=['POST'])
def refresh_data():
    """Refresh stock data for all companies"""
    try:
        collector.update_all_stocks()
        return jsonify({
            'success': True,
            'message': 'Data refresh initiated'
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/top-performers', methods=['GET'])
def get_top_performers():
    """Get top performing stocks"""
    try:
        days = request.args.get('days', 30, type=int)
        limit = request.args.get('limit', 10, type=int)
        
        performers = analytics.get_top_performers(days, limit)
        
        if not performers:
            return jsonify({
                'success': False,
                'error': 'No performance data available'
            }), 404
            
        return jsonify({
            'success': True,
            'data': performers
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'success': True,
        'message': 'API is running',
        'timestamp': datetime.now().isoformat()
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)