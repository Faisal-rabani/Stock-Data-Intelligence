from datetime import datetime, timedelta
import pandas as pd
import numpy as np

class Analytics:
    def __init__(self, database):
        self.db = database
    
    def get_52_week_summary(self, symbol):
        """Get 52-week high, low, and average close for a symbol"""
        try:
            end_date = datetime.now()
            start_date = end_date - timedelta(days=365)
            
            data = self.db.get_stock_data(symbol, start_date, end_date)
            
            if not data:
                return None
            
            df = pd.DataFrame(data)
            
            summary = {
                'symbol': symbol,
                'week_52_high': float(df['high_price'].max()),
                'week_52_low': float(df['low_price'].min()),
                'average_close': float(df['close_price'].mean()),
                'current_price': float(df['close_price'].iloc[0]),  # Most recent price
                'total_volume': int(df['volume'].sum()),
                'trading_days': len(df),
                'price_change_52w': self._calculate_price_change_52w(df),
                'volatility_avg': float(df['volatility_score'].mean()) if df['volatility_score'].notna().any() else 0
            }
            
            # Add performance metrics
            summary['performance_vs_52w_high'] = ((summary['current_price'] - summary['week_52_high']) / summary['week_52_high']) * 100
            summary['performance_vs_52w_low'] = ((summary['current_price'] - summary['week_52_low']) / summary['week_52_low']) * 100
            
            return summary
            
        except Exception as e:
            print(f"Error calculating 52-week summary for {symbol}: {str(e)}")
            return None
    
    def _calculate_price_change_52w(self, df):
        """Calculate 52-week price change percentage"""
        if len(df) < 2:
            return 0
        
        current_price = df['close_price'].iloc[0]
        year_ago_price = df['close_price'].iloc[-1]
        
        return ((current_price - year_ago_price) / year_ago_price) * 100
    
    def compare_stocks(self, symbol1, symbol2, days=90):
        """Compare performance of two stocks"""
        try:
            end_date = datetime.now()
            start_date = end_date - timedelta(days=days)
            
            # Get data for both stocks
            data1 = self.db.get_stock_data(symbol1, start_date, end_date)
            data2 = self.db.get_stock_data(symbol2, start_date, end_date)
            
            if not data1 or not data2:
                return {
                    'error': 'Insufficient data for comparison',
                    'symbol1': symbol1,
                    'symbol2': symbol2
                }
            
            df1 = pd.DataFrame(data1)
            df2 = pd.DataFrame(data2)
            
            # Calculate comparison metrics
            comparison = {
                'symbol1': symbol1,
                'symbol2': symbol2,
                'period_days': days,
                'comparison_date': end_date.isoformat(),
                
                # Price metrics
                'current_prices': {
                    symbol1: float(df1['close_price'].iloc[0]),
                    symbol2: float(df2['close_price'].iloc[0])
                },
                
                # Performance over period
                'period_returns': {
                    symbol1: self._calculate_period_return(df1),
                    symbol2: self._calculate_period_return(df2)
                },
                
                # Volatility comparison
                'volatility': {
                    symbol1: float(df1['volatility_score'].mean()) if df1['volatility_score'].notna().any() else 0,
                    symbol2: float(df2['volatility_score'].mean()) if df2['volatility_score'].notna().any() else 0
                },
                
                # Volume comparison
                'avg_volume': {
                    symbol1: int(df1['volume'].mean()),
                    symbol2: int(df2['volume'].mean())
                },
                
                # High/Low comparison
                'period_high': {
                    symbol1: float(df1['high_price'].max()),
                    symbol2: float(df2['high_price'].max())
                },
                'period_low': {
                    symbol1: float(df1['low_price'].min()),
                    symbol2: float(df2['low_price'].min())
                }
            }
            
            # Add correlation if both stocks have sufficient data
            comparison['correlation'] = self._calculate_correlation(df1, df2)
            
            # Determine winner
            comparison['better_performer'] = symbol1 if comparison['period_returns'][symbol1] > comparison['period_returns'][symbol2] else symbol2
            
            return comparison
            
        except Exception as e:
            print(f"Error comparing stocks {symbol1} and {symbol2}: {str(e)}")
            return {
                'error': str(e),
                'symbol1': symbol1,
                'symbol2': symbol2
            }
    
    def _calculate_period_return(self, df):
        """Calculate return over the period"""
        if len(df) < 2:
            return 0
        
        start_price = df['close_price'].iloc[-1]
        end_price = df['close_price'].iloc[0]
        
        return ((end_price - start_price) / start_price) * 100
    
    def _calculate_correlation(self, df1, df2):
        """Calculate correlation between two stocks"""
        try:
            # Align dates and calculate correlation of daily returns
            df1_returns = df1.set_index('date')['daily_return'].dropna()
            df2_returns = df2.set_index('date')['daily_return'].dropna()
            
            # Find common dates
            common_dates = df1_returns.index.intersection(df2_returns.index)
            
            if len(common_dates) < 10:  # Need at least 10 common data points
                return None
            
            correlation = df1_returns[common_dates].corr(df2_returns[common_dates])
            
            return float(correlation) if not pd.isna(correlation) else None
            
        except Exception as e:
            print(f"Error calculating correlation: {str(e)}")
            return None
    
    def get_top_performers(self, days=30, limit=10):
        """Get top performing stocks over specified period"""
        try:
            companies = self.db.get_companies()
            performers = []
            
            end_date = datetime.now()
            start_date = end_date - timedelta(days=days)
            
            for company in companies:
                symbol = company['symbol']
                data = self.db.get_stock_data(symbol, start_date, end_date)
                
                if data and len(data) >= 2:
                    df = pd.DataFrame(data)
                    period_return = self._calculate_period_return(df)
                    
                    performers.append({
                        'symbol': symbol,
                        'name': company['name'],
                        'return': period_return,
                        'current_price': float(df['close_price'].iloc[0])
                    })
            
            # Sort by return and get top performers
            performers.sort(key=lambda x: x['return'], reverse=True)
            
            return {
                'period_days': days,
                'top_gainers': performers[:limit],
                'top_losers': performers[-limit:] if len(performers) >= limit else []
            }
            
        except Exception as e:
            print(f"Error getting top performers: {str(e)}")
            return None