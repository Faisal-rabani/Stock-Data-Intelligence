from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
from database import Database

load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize database
db = Database()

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
        # Get 1 year of data
        end_date = datetime.now()
        start_date = end_date - timedelta(days=365)
        
        data = db.get_stock_data(symbol, start_date, end_date)
        
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data found for symbol'
            }), 404
        
        # Calculate summary statistics
        prices = [record['close_price'] for record in data]
        highs = [record['high_price'] for record in data]
        lows = [record['low_price'] for record in data]
        volumes = [record['volume'] for record in data]
        volatilities = [record['volatility_score'] for record in data if record['volatility_score']]
        
        current_price = data[0]['close_price']
        week_52_high = max(highs)
        week_52_low = min(lows)
        average_close = sum(prices) / len(prices)
        
        # Calculate 52-week change
        if len(data) > 1:
            year_ago_price = data[-1]['close_price']
            price_change_52w = ((current_price - year_ago_price) / year_ago_price) * 100
        else:
            price_change_52w = 0
        
        summary = {
            'symbol': symbol,
            'week_52_high': week_52_high,
            'week_52_low': week_52_low,
            'average_close': average_close,
            'current_price': current_price,
            'total_volume': sum(volumes),
            'trading_days': len(data),
            'price_change_52w': price_change_52w,
            'volatility_avg': sum(volatilities) / len(volatilities) if volatilities else 0,
            'performance_vs_52w_high': ((current_price - week_52_high) / week_52_high) * 100,
            'performance_vs_52w_low': ((current_price - week_52_low) / week_52_low) * 100
        }
            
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
        days = request.args.get('days', 90, type=int)
        
        if not symbol1 or not symbol2:
            return jsonify({
                'success': False,
                'error': 'Both symbol1 and symbol2 parameters are required'
            }), 400
        
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        data1 = db.get_stock_data(symbol1, start_date, end_date)
        data2 = db.get_stock_data(symbol2, start_date, end_date)
        
        if not data1 or not data2:
            return jsonify({
                'success': False,
                'error': 'Insufficient data for comparison'
            }), 404
        
        def calculate_period_return(data):
            if len(data) < 2:
                return 0
            start_price = data[-1]['close_price']
            end_price = data[0]['close_price']
            return ((end_price - start_price) / start_price) * 100
        
        comparison = {
            'symbol1': symbol1,
            'symbol2': symbol2,
            'period_days': days,
            'comparison_date': end_date.isoformat(),
            
            'current_prices': {
                symbol1: data1[0]['close_price'],
                symbol2: data2[0]['close_price']
            },
            
            'period_returns': {
                symbol1: calculate_period_return(data1),
                symbol2: calculate_period_return(data2)
            },
            
            'volatility': {
                symbol1: sum(record['volatility_score'] for record in data1) / len(data1),
                symbol2: sum(record['volatility_score'] for record in data2) / len(data2)
            },
            
            'avg_volume': {
                symbol1: int(sum(record['volume'] for record in data1) / len(data1)),
                symbol2: int(sum(record['volume'] for record in data2) / len(data2))
            },
            
            'period_high': {
                symbol1: max(record['high_price'] for record in data1),
                symbol2: max(record['high_price'] for record in data2)
            },
            
            'period_low': {
                symbol1: min(record['low_price'] for record in data1),
                symbol2: min(record['low_price'] for record in data2)
            }
        }
        
        # Determine better performer
        comparison['better_performer'] = symbol1 if comparison['period_returns'][symbol1] > comparison['period_returns'][symbol2] else symbol2
        
        return jsonify({
            'success': True,
            'data': comparison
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
        
        companies = db.get_companies()
        performers = []
        
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        for company in companies:
            symbol = company['symbol']
            data = db.get_stock_data(symbol, start_date, end_date)
            
            if data and len(data) >= 2:
                start_price = data[-1]['close_price']
                end_price = data[0]['close_price']
                period_return = ((end_price - start_price) / start_price) * 100
                
                performers.append({
                    'symbol': symbol,
                    'name': company['name'],
                    'return': period_return,
                    'current_price': end_price
                })
        
        # Sort by return
        performers.sort(key=lambda x: x['return'], reverse=True)
        
        result = {
            'period_days': days,
            'top_gainers': performers[:limit],
            'top_losers': performers[-limit:] if len(performers) >= limit else []
        }
        
        return jsonify({
            'success': True,
            'data': result
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/refresh-data', methods=['POST'])
def refresh_data():
    """Refresh stock data (simplified version)"""
    try:
        return jsonify({
            'success': True,
            'message': 'Data refresh completed (using existing database data)'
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
        'message': 'API is running with PostgreSQL database',
        'timestamp': datetime.now().isoformat(),
        'database': 'PostgreSQL',
        'companies_count': len(db.get_companies())
    })

if __name__ == '__main__':
    print("🚀 Starting Stock Dashboard API...")
    print("📊 Using PostgreSQL database")
    print("🌐 API available at: http://localhost:5000")
    print("💡 Frontend should connect to: http://localhost:3000")
    print("🔍 Health check: http://localhost:5000/health")
    app.run(debug=True, host='0.0.0.0', port=5000)