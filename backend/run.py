#!/usr/bin/env python3
"""
Production runner for the Flask application
"""

from app import app
from config import Config

if __name__ == '__main__':
    config = Config()
    app.run(
        host='0.0.0.0',
        port=config.API_PORT,
        debug=config.DEBUG
    )