import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { stockAPI } from '../services/api';
import StockChart from './StockChart';

const Dashboard = () => {
    const [companies, setCompanies] = useState( [] );
    const [selectedStock, setSelectedStock] = useState( null );
    const [stockData, setStockData] = useState( null );
    const [loading, setLoading] = useState( true );
    const [error, setError] = useState( null );
    const [refreshing, setRefreshing] = useState( false );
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
                </div>
            </Container>
        );
    }

    return (
        <Container fluid className="mt-3">
            <Row>
                <Col md={3} className="sidebar">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5>Companies</h5>
                        <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={refreshData}
                            disabled={refreshing}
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
                                <div className="fw-bold">{company.symbol}</div>
                                <div className="small text-muted">{company.name}</div>
                            </div>
                        ) )}
                    </div>
                </Col>

                <Col md={9}>
                    {selectedStock && (
                        <>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h3>{selectedStock}</h3>
                                <div>
                                    <Button
                                        variant="outline-primary"
                                        className="me-2"
                                        onClick={() => navigate( `/stock/${selectedStock}` )}
                                    >
                                        View Details
                                    </Button>
                                    <Button
                                        variant="outline-secondary"
                                        onClick={() => navigate( '/compare' )}
                                    >
                                        Compare
                                    </Button>
                                </div>
                            </div>

                            {stockData && stockData.length > 0 && (
                                <>
                                    <Row className="mb-4">
                                        <Col md={3}>
                                            <Card className="metric-card">
                                                <Card.Body className="text-center">
                                                    <div className="metric-value">
                                                        {formatPrice( stockData[0].close_price )}
                                                    </div>
                                                    <div className="metric-label">Current Price</div>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                        <Col md={3}>
                                            <Card className="metric-card">
                                                <Card.Body className="text-center">
                                                    <div className="metric-value">
                                                        {formatPercentage( stockData[0].daily_return * 100 )}
                                                    </div>
                                                    <div className="metric-label">Daily Return</div>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                        <Col md={3}>
                                            <Card className="metric-card">
                                                <Card.Body className="text-center">
                                                    <div className="metric-value">
                                                        {stockData[0].moving_avg_7 ? formatPrice( stockData[0].moving_avg_7 ) : 'N/A'}
                                                    </div>
                                                    <div className="metric-label">7-Day MA</div>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                        <Col md={3}>
                                            <Card className="metric-card">
                                                <Card.Body className="text-center">
                                                    <div className="metric-value">
                                                        {stockData[0].volatility_score ? ( stockData[0].volatility_score * 100 ).toFixed( 2 ) + '%' : 'N/A'}
                                                    </div>
                                                    <div className="metric-label">Volatility</div>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                    </Row>

                                    <Card>
                                        <Card.Header>
                                            <h5>Price Chart - Last 30 Days</h5>
                                        </Card.Header>
                                        <Card.Body>
                                            <StockChart data={stockData} symbol={selectedStock} />
                                        </Card.Body>
                                    </Card>
                                </>
                            )}

                            {stockData && stockData.length === 0 && (
                                <Alert variant="info">
                                    No data available for {selectedStock}. Try refreshing the data.
                                </Alert>
                            )}
                        </>
                    )}

                    {!selectedStock && (
                        <div className="text-center mt-5">
                            <h4>Select a company to view stock data</h4>
                        </div>
                    )}
                </Col>
            </Row>
        </Container>
    );
};

export default Dashboard;