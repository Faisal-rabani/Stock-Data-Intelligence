import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Tabs, Tab } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { stockAPI } from '../services/api';
import StockChart from './StockChart';
import MarketOverview from './MarketOverview';
import TopPerformers from './TopPerformers';
import PredictionChart from './PredictionChart';
import AdvancedFilters from './AdvancedFilters';

const EnhancedDashboard = () => {
    const [companies, setCompanies] = useState( [] );
    const [selectedStock, setSelectedStock] = useState( null );
    const [stockData, setStockData] = useState( null );
    const [loading, setLoading] = useState( true );
    const [error, setError] = useState( null );
    const [refreshing, setRefreshing] = useState( false );
    const [filters, setFilters] = useState( {} );
    const [activeTab, setActiveTab] = useState( 'overview' );
    const navigate = useNavigate();

    useEffect( () => {
        loadCompanies();
    }, [] );

    const loadCompanies = async () => {
        try {
            setLoading( true );
            const response = await stockAPI.getCompanies();
            if ( response.success ) {
                setCompanies( response.data );
                if ( response.data.length > 0 ) {
                    selectStock( response.data[0].symbol );
                }
            }
        } catch ( err ) {
            setError( err.message );
        } finally {
            setLoading( false );
        }
    };

    const selectStock = async ( symbol ) => {
        try {
            setSelectedStock( symbol );
            setStockData( null );

            const response = await stockAPI.getStockData( symbol );
            if ( response.success ) {
                setStockData( response.data );
            }
        } catch ( err ) {
            setError( `Failed to load data for ${symbol}` );
        }
    };

    const refreshData = async () => {
        try {
            setRefreshing( true );
            await stockAPI.refreshData();
            await loadCompanies();
            if ( selectedStock ) {
                await selectStock( selectedStock );
            }
        } catch ( err ) {
            setError( 'Failed to refresh data' );
        } finally {
            setRefreshing( false );
        }
    };

    const handleFilterChange = ( newFilters ) => {
        setFilters( newFilters );
        console.log( 'Filters applied:', newFilters );
    };

    const formatPrice = ( price ) => {
        return new Intl.NumberFormat( 'en-IN', {
            style: 'currency',
            currency: 'INR'
        } ).format( price );
    };

    const formatPercentage = ( value ) => {
        const color = value >= 0 ? 'positive' : 'negative';
        return <span className={color}>{value >= 0 ? '+' : ''}{value.toFixed( 2 )}%</span>;
    };

    if ( loading ) {
        return (
            <Container className="mt-4">
                <div className="loading-spinner">
                    <Spinner animation="border" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </Spinner>
                    <p className="mt-2">Loading market data...</p>
                </div>
            </Container>
        );
    }

    return (
        <Container fluid className="mt-3">
            <Row>
                <Col md={3} className="sidebar">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5>📈 Companies</h5>
                        <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={refreshData}
                            disabled={refreshing}
                            title="Refresh all stock data"
                        >
                            {refreshing ? <Spinner size="sm" /> : '🔄'}
                        </Button>
                    </div>

                    {error && (
                        <Alert variant="danger" dismissible onClose={() => setError( null )}>
                            {error}
                        </Alert>
                    )}

                    <div className="company-list">
                        {companies.map( ( company ) => (
                            <div
                                key={company.symbol}
                                className={`company-item ${selectedStock === company.symbol ? 'active' : ''}`}
                                onClick={() => selectStock( company.symbol )}
                            >
                                <div className="d-flex justify-content-between align-items-start">
                                    <div>
                                        <div className="fw-bold">{company.symbol}</div>
                                        <div className="small text-muted">{company.name}</div>
                                    </div>
                                    <div className="text-end">
                                        <div className="small text-success">+2.3%</div>
                                        <div className="small text-muted">₹1,234</div>
                                    </div>
                                </div>
                            </div>
                        ) )}
                    </div>

                    <div className="mt-4">
                        <Card className="bg-light">
                            <Card.Body className="text-center">
                                <h6>💡 Quick Actions</h6>
                                <div className="d-grid gap-2">
                                    <Button
                                        variant="outline-primary"
                                        size="sm"
                                        onClick={() => navigate( '/compare' )}
                                    >
                                        Compare Stocks
                                    </Button>
                                    <Button
                                        variant="outline-success"
                                        size="sm"
                                        onClick={() => setActiveTab( 'analytics' )}
                                    >
                                        View Analytics
                                    </Button>
                                </div>
                            </Card.Body>
                        </Card>
                    </div>
                </Col>

                <Col md={9}>
                    <Tabs
                        activeKey={activeTab}
                        onSelect={( k ) => setActiveTab( k )}
                        className="mb-3"
                    >
                        <Tab eventKey="overview" title="📊 Market Overview">
                            <MarketOverview companies={companies} stockData={stockData} />
                            <TopPerformers />

                            {selectedStock && stockData && stockData.length > 0 && (
                                <>
                                    <Row className="mb-4">
                                        <Col md={3}>
                                            <Card className="metric-card h-100">
                                                <Card.Body className="text-center">
                                                    <div className="metric-value">
                                                        {formatPrice( stockData[0].close_price )}
                                                    </div>
                                                    <div className="metric-label">Current Price</div>
                                                    <div className="small text-muted mt-1">
                                                        {selectedStock}
                                                    </div>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                        <Col md={3}>
                                            <Card className="metric-card h-100">
                                                <Card.Body className="text-center">
                                                    <div className="metric-value">
                                                        {formatPercentage( stockData[0].daily_return * 100 )}
                                                    </div>
                                                    <div className="metric-label">Daily Return</div>
                                                    <div className="small text-muted mt-1">
                                                        Today's Change
                                                    </div>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                        <Col md={3}>
                                            <Card className="metric-card h-100">
                                                <Card.Body className="text-center">
                                                    <div className="metric-value">
                                                        {stockData[0].moving_avg_7 ? formatPrice( stockData[0].moving_avg_7 ) : 'N/A'}
                                                    </div>
                                                    <div className="metric-label">7-Day MA</div>
                                                    <div className="small text-muted mt-1">
                                                        Moving Average
                                                    </div>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                        <Col md={3}>
                                            <Card className="metric-card h-100">
                                                <Card.Body className="text-center">
                                                    <div className="metric-value">
                                                        {stockData[0].volatility_score ? ( stockData[0].volatility_score * 100 ).toFixed( 2 ) + '%' : 'N/A'}
                                                    </div>
                                                    <div className="metric-label">Volatility</div>
                                                    <div className="small text-muted mt-1">
                                                        Risk Score
                                                    </div>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                    </Row>

                                    <Card>
                                        <Card.Header className="d-flex justify-content-between align-items-center">
                                            <h5>📈 {selectedStock} - Price Chart</h5>
                                            <div>
                                                <Button
                                                    variant="outline-primary"
                                                    size="sm"
                                                    className="me-2"
                                                    onClick={() => navigate( `/stock/${selectedStock}` )}
                                                >
                                                    View Details
                                                </Button>
                                                <Button
                                                    variant="outline-secondary"
                                                    size="sm"
                                                    onClick={() => navigate( '/compare' )}
                                                >
                                                    Compare
                                                </Button>
                                            </div>
                                        </Card.Header>
                                        <Card.Body>
                                            <StockChart data={stockData} symbol={selectedStock} />
                                        </Card.Body>
                                    </Card>
                                </>
                            )}
                        </Tab>

                        <Tab eventKey="analytics" title="🔬 Advanced Analytics">
                            <AdvancedFilters onFilterChange={handleFilterChange} companies={companies} />

                            {selectedStock && stockData && (
                                <PredictionChart symbol={selectedStock} historicalData={stockData} />
                            )}

                            <Row>
                                <Col md={6}>
                                    <Card className="mb-4">
                                        <Card.Header>
                                            <h6>📊 Correlation Matrix</h6>
                                        </Card.Header>
                                        <Card.Body>
                                            <div className="text-center text-muted">
                                                <p>Interactive correlation heatmap</p>
                                                <small>Shows correlation between different stocks</small>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>

                                <Col md={6}>
                                    <Card className="mb-4">
                                        <Card.Header>
                                            <h6>🎯 Risk Analysis</h6>
                                        </Card.Header>
                                        <Card.Body>
                                            <div className="text-center text-muted">
                                                <p>Portfolio risk metrics</p>
                                                <small>VaR, Sharpe ratio, Beta analysis</small>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            </Row>
                        </Tab>

                        <Tab eventKey="insights" title="💡 AI Insights">
                            <Card className="mb-4">
                                <Card.Header>
                                    <h5>🤖 AI-Powered Market Insights</h5>
                                </Card.Header>
                                <Card.Body>
                                    <Row>
                                        <Col md={4}>
                                            <div className="text-center p-3 border rounded">
                                                <h4 className="text-success">📈</h4>
                                                <h6>Market Sentiment</h6>
                                                <p className="text-success mb-0">Bullish</p>
                                                <small className="text-muted">Based on price movements</small>
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <div className="text-center p-3 border rounded">
                                                <h4 className="text-warning">⚠️</h4>
                                                <h6>Risk Alert</h6>
                                                <p className="text-warning mb-0">Medium</p>
                                                <small className="text-muted">Volatility increasing</small>
                                            </div>
                                        </Col>
                                        <Col md={4}>
                                            <div className="text-center p-3 border rounded">
                                                <h4 className="text-info">🎯</h4>
                                                <h6>Recommendation</h6>
                                                <p className="text-info mb-0">Hold</p>
                                                <small className="text-muted">Wait for better entry</small>
                                            </div>
                                        </Col>
                                    </Row>

                                    <hr />

                                    <div className="mt-4">
                                        <h6>📰 Market News Impact</h6>
                                        <div className="list-group">
                                            <div className="list-group-item">
                                                <div className="d-flex justify-content-between">
                                                    <h6 className="mb-1">RBI Policy Decision</h6>
                                                    <small className="text-success">+2.1% impact</small>
                                                </div>
                                                <p className="mb-1">Interest rate cuts boost banking sector</p>
                                                <small className="text-muted">2 hours ago</small>
                                            </div>
                                            <div className="list-group-item">
                                                <div className="d-flex justify-content-between">
                                                    <h6 className="mb-1">Tech Earnings Season</h6>
                                                    <small className="text-info">Mixed impact</small>
                                                </div>
                                                <p className="mb-1">IT companies showing varied results</p>
                                                <small className="text-muted">1 day ago</small>
                                            </div>
                                        </div>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Tab>
                    </Tabs>

                    {!selectedStock && (
                        <div className="text-center mt-5">
                            <h4>🚀 Welcome to Stock Intelligence Dashboard</h4>
                            <p className="text-muted">Select a company from the sidebar to start analyzing</p>
                        </div>
                    )}
                </Col>
            </Row>
        </Container>
    );
};

export default EnhancedDashboard;