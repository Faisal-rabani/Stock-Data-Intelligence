import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Alert, Spinner, Table } from 'react-bootstrap';
import { stockAPI } from '../services/api';
import StockChart from './StockChart';

const StockDetail = () => {
    const { symbol } = useParams();
    const navigate = useNavigate();
    const [stockData, setStockData] = useState( null );
    const [summary, setSummary] = useState( null );
    const [loading, setLoading] = useState( true );
    const [error, setError] = useState( null );

    useEffect( () => {
        loadStockDetails();
    }, [symbol] );

    const loadStockDetails = async () => {
        try {
            setLoading( true );
            setError( null );

            const [dataResponse, summaryResponse] = await Promise.all( [
                stockAPI.getStockData( symbol ),
                stockAPI.getStockSummary( symbol )
            ] );

            if ( dataResponse.success ) {
                setStockData( dataResponse.data );
            }

            if ( summaryResponse.success ) {
                setSummary( summaryResponse.data );
            }
        } catch ( err ) {
            setError( err.message );
        } finally {
            setLoading( false );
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

    const formatNumber = ( num ) => {
        return new Intl.NumberFormat( 'en-IN' ).format( num );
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

    if ( error ) {
        return (
            <Container className="mt-4">
                <Alert variant="danger">
                    <Alert.Heading>Error Loading Stock Data</Alert.Heading>
                    <p>{error}</p>
                    <Button variant="outline-danger" onClick={() => navigate( '/' )}>
                        Back to Dashboard
                    </Button>
                </Alert>
            </Container>
        );
    }

    return (
        <Container className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>{symbol} - Stock Details</h2>
                <div>
                    <Button variant="outline-secondary" className="me-2" onClick={() => navigate( '/' )}>
                        Back to Dashboard
                    </Button>
                    <Button variant="outline-primary" onClick={() => navigate( '/compare' )}>
                        Compare Stocks
                    </Button>
                </div>
            </div>

            {summary && (
                <Row className="mb-4">
                    <Col md={3}>
                        <Card className="metric-card h-100">
                            <Card.Body className="text-center">
                                <div className="metric-value">{formatPrice( summary.current_price )}</div>
                                <div className="metric-label">Current Price</div>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="metric-card h-100">
                            <Card.Body className="text-center">
                                <div className="metric-value">{formatPrice( summary.week_52_high )}</div>
                                <div className="metric-label">52-Week High</div>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="metric-card h-100">
                            <Card.Body className="text-center">
                                <div className="metric-value">{formatPrice( summary.week_52_low )}</div>
                                <div className="metric-label">52-Week Low</div>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3}>
                        <Card className="metric-card h-100">
                            <Card.Body className="text-center">
                                <div className="metric-value">{formatPercentage( summary.price_change_52w )}</div>
                                <div className="metric-label">52-Week Change</div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            )}

            <Row>
                <Col md={8}>
                    {stockData && stockData.length > 0 && (
                        <Card className="mb-4">
                            <Card.Header>
                                <h5>Price Chart - Last 30 Days</h5>
                            </Card.Header>
                            <Card.Body>
                                <StockChart data={stockData} symbol={symbol} />
                            </Card.Body>
                        </Card>
                    )}
                </Col>

                <Col md={4}>
                    {summary && (
                        <Card className="mb-4">
                            <Card.Header>
                                <h5>Key Statistics</h5>
                            </Card.Header>
                            <Card.Body>
                                <Table borderless size="sm">
                                    <tbody>
                                        <tr>
                                            <td>Average Close:</td>
                                            <td className="text-end">{formatPrice( summary.average_close )}</td>
                                        </tr>
                                        <tr>
                                            <td>Total Volume:</td>
                                            <td className="text-end">{formatNumber( summary.total_volume )}</td>
                                        </tr>
                                        <tr>
                                            <td>Trading Days:</td>
                                            <td className="text-end">{summary.trading_days}</td>
                                        </tr>
                                        <tr>
                                            <td>Avg Volatility:</td>
                                            <td className="text-end">{( summary.volatility_avg * 100 ).toFixed( 2 )}%</td>
                                        </tr>
                                        <tr>
                                            <td>vs 52W High:</td>
                                            <td className="text-end">{formatPercentage( summary.performance_vs_52w_high )}</td>
                                        </tr>
                                        <tr>
                                            <td>vs 52W Low:</td>
                                            <td className="text-end">{formatPercentage( summary.performance_vs_52w_low )}</td>
                                        </tr>
                                    </tbody>
                                </Table>
                            </Card.Body>
                        </Card>
                    )}
                </Col>
            </Row>

            {stockData && stockData.length > 0 && (
                <Card>
                    <Card.Header>
                        <h5>Recent Trading Data</h5>
                    </Card.Header>
                    <Card.Body>
                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            <Table striped bordered hover size="sm">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Open</th>
                                        <th>High</th>
                                        <th>Low</th>
                                        <th>Close</th>
                                        <th>Volume</th>
                                        <th>Daily Return</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stockData.slice( 0, 15 ).map( ( row, index ) => (
                                        <tr key={index}>
                                            <td>{new Date( row.date ).toLocaleDateString()}</td>
                                            <td>{formatPrice( row.open_price )}</td>
                                            <td>{formatPrice( row.high_price )}</td>
                                            <td>{formatPrice( row.low_price )}</td>
                                            <td>{formatPrice( row.close_price )}</td>
                                            <td>{formatNumber( row.volume )}</td>
                                            <td>{formatPercentage( row.daily_return * 100 )}</td>
                                        </tr>
                                    ) )}
                                </tbody>
                            </Table>
                        </div>
                    </Card.Body>
                </Card>
            )}
        </Container>
    );
};

export default StockDetail;