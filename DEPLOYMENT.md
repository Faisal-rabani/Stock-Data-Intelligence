# 🚀 Deployment Guide - Stock Data Intelligence Dashboard

This guide covers deploying the Stock Data Intelligence Dashboard to various cloud platforms.

## 🌐 Deployment Options

### Option 1: Heroku (Recommended for Backend)

#### Backend Deployment on Heroku

1. **Install Heroku CLI**
   ```bash
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Create Heroku App**
   ```bash
   cd backend
   heroku create stock-dashboard-api
   ```

3. **Add PostgreSQL Add-on**
   ```bash
   heroku addons:create heroku-postgresql:hobby-dev
   ```

4. **Create Procfile**
   ```bash
   echo "web: python simple_app.py" > Procfile
   ```

5. **Set Environment Variables**
   ```bash
   heroku config:set FLASK_ENV=production
   heroku config:set SECRET_KEY=your-secret-key
   ```

6. **Deploy**
   ```bash
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

#### Frontend Deployment on Vercel

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy Frontend**
   ```bash
   cd frontend
   vercel --prod
   ```

3. **Update API URL**
   - Update API calls to use Heroku backend URL
   - Set environment variable: `REACT_APP_API_URL=https://your-heroku-app.herokuapp.com`

### Option 2: Railway (Full Stack)

1. **Connect GitHub Repository**
   - Go to [Railway.app](https://railway.app)
   - Connect your GitHub repository

2. **Deploy Backend**
   - Railway will auto-detect Python app
   - Add PostgreSQL database service
   - Set environment variables

3. **Deploy Frontend**
   - Create new service for frontend
   - Set build command: `npm run build`
   - Set start command: `npx serve -s build`

### Option 3: DigitalOcean App Platform

1. **Create App**
   - Go to DigitalOcean App Platform
   - Connect GitHub repository

2. **Configure Services**
   ```yaml
   # app.yaml
   name: stock-dashboard
   services:
   - name: backend
     source_dir: /backend
     github:
       repo: Faisal-rabani/Stock-Data-Intelligence
       branch: main
     run_command: python simple_app.py
     environment_slug: python
     instance_count: 1
     instance_size_slug: basic-xxs
   - name: frontend
     source_dir: /frontend
     github:
       repo: Faisal-rabani/Stock-Data-Intelligence
       branch: main
     build_command: npm run build
     run_command: npx serve -s build
     environment_slug: node-js
   databases:
   - name: db
     engine: PG
     version: "13"
   ```

## 🔧 Production Configuration

### Backend Production Settings

1. **Update simple_app.py for production**
   ```python
   if __name__ == '__main__':
       port = int(os.environ.get('PORT', 5000))
       app.run(host='0.0.0.0', port=port, debug=False)
   ```

2. **Create requirements.txt**
   ```txt
   Flask==2.3.3
   Flask-CORS==4.0.0
   psycopg2-binary==2.9.11
   python-dotenv==1.0.0
   gunicorn==21.2.0
   ```

3. **Create Procfile**
   ```
   web: gunicorn simple_app:app
   ```

### Frontend Production Settings

1. **Update API URLs**
   ```javascript
   // In src/services/api.js
   const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
   ```

2. **Build for production**
   ```bash
   npm run build
   ```

## 🗄️ Database Migration

### For Production Database

1. **Export Local Data**
   ```bash
   pg_dump -h localhost -U postgres stock_dashboard > backup.sql
   ```

2. **Import to Production**
   ```bash
   # For Heroku
   heroku pg:psql < backup.sql
   
   # For other platforms
   psql -h production-host -U username -d database < backup.sql
   ```

### Environment Variables for Production

```env
# Production .env
DATABASE_URL=postgresql://user:password@host:port/database
FLASK_ENV=production
SECRET_KEY=your-production-secret-key
CORS_ORIGINS=https://your-frontend-domain.com
```

## 🔒 Security Considerations

### Backend Security

1. **Use HTTPS only**
2. **Set secure CORS origins**
3. **Use environment variables for secrets**
4. **Enable rate limiting**
5. **Validate all inputs**

### Database Security

1. **Use SSL connections**
2. **Restrict database access**
3. **Regular backups**
4. **Monitor for unusual activity**

## 📊 Monitoring and Logging

### Application Monitoring

1. **Add logging to Flask app**
   ```python
   import logging
   logging.basicConfig(level=logging.INFO)
   ```

2. **Monitor API endpoints**
3. **Set up error tracking (Sentry)**
4. **Monitor database performance**

### Health Checks

```python
@app.route('/health')
def health_check():
    return jsonify({
        'status': 'healthy',
        'database': 'connected',
        'timestamp': datetime.now().isoformat()
    })
```

## 🚀 CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Deploy to Heroku
      uses: akhileshns/heroku-deploy@v3.12.12
      with:
        heroku_api_key: ${{secrets.HEROKU_API_KEY}}
        heroku_app_name: "your-app-name"
        heroku_email: "your-email@example.com"
```

## 📈 Performance Optimization

### Backend Optimization

1. **Database indexing**
2. **Query optimization**
3. **Caching with Redis**
4. **Connection pooling**

### Frontend Optimization

1. **Code splitting**
2. **Lazy loading**
3. **Image optimization**
4. **CDN for static assets**

## 🔄 Backup Strategy

### Database Backups

```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump $DATABASE_URL > backup_$DATE.sql
```

### Application Backups

1. **Code repository (GitHub)**
2. **Environment configurations**
3. **SSL certificates**
4. **Application logs**

## 📞 Production Support

### Monitoring Checklist

- [ ] Application is accessible
- [ ] Database connections working
- [ ] API endpoints responding
- [ ] Frontend loading correctly
- [ ] SSL certificates valid
- [ ] Backups running
- [ ] Logs being collected

### Troubleshooting Production Issues

1. **Check application logs**
2. **Verify database connectivity**
3. **Test API endpoints**
4. **Monitor resource usage**
5. **Check external dependencies**

---

## 🎉 Deployment Success!

Once deployed, your Stock Data Intelligence Dashboard will be accessible worldwide, ready to impress potential employers and users with its professional-grade architecture and features.

**Live URLs:**
- Frontend: `https://your-frontend-domain.com`
- Backend API: `https://your-backend-domain.com`
- Health Check: `https://your-backend-domain.com/health`

---

**Happy Deploying!** 🚀