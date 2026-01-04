import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Table } from 'react-bootstrap';
import { stockAPI } from '../services/api';

const Compare = () => {
    const [companies, setCompanies] = useState( [] );
    const [symbol1, setSymbol1] = useState( '' );
    const [symbol2, setSymbol2] = useState( '' );
    const [comparison, setComparison] = useState( null );
    const [loading, setLoading] = useState( false );
    const [error, setError] = useState( null );

    useEffect( () => {
        loadCompanies();
    }, [] );

    const loadCompanies = async () => {
        try {
            const response = await stockAPI.getCompanies();
            if ( response.success ) {
                setCompanies( response.data );
                if ( response.data.length >= 2 ) {
                    setSymbol1( response.data[0].symbol );
                    setSymbol2( response.data[1].symbol );
                }
            }
        } catch ( err ) {
            setError( err.message );
        }
    };

    const handleCompare = async () => {
        if ( !symbol1 || !symbol2 ) {
            setError( 'Please select both stocks to compare' );
            return;
        }

        if ( symbol1 === symbol2 ) {
            setError( 'Please select different stocks to compare' );
            return;
        }

        try {
            setLoading( true );
            setError( null );

            const response = await stockAPI.compareStocks( symbol1, symbol2 );
            if ( response.success ) {
                setComparison( response.data );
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

    const getWinnerClass = ( symbol, winnerSymbol ) => {
        return symbol === winnerSymbol ? 'border-success' : '';
    };

    return (
        <Container className="mt-4">
            <h2 className="mb-4">Compare Stocks</h2>

            <Card className="mb-4">
                <Card.Header>
                    <h5>Select Stocks to Compare</h5>
                </Card.Header>
                <Card.Body>
                    <Row>
                        <Col md={4}>
                            <Form.Group className="mb-3">
                                <Form.Label>First Stock</Form.Label>
                                <Form.Select
                                    value={symbol1}
                                    onChange={( e ) => setSymbol1( e.target.value )}
                                >
                                    <option value="">Select a stock...</option>
                                    {companies.map( ( company ) => (
                                        <option key={company.symbol} value={company.symbol}>
                                            {company.symbol} - {company.name}
                                        </option>
                                    ) )}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col md={4}>
                            <Form.Group className="mb-3">
                                <Form.Label>Second Stock</Form.Label>
                                <Form.Select
                                    value={symbol2}
                                    onChange={( e ) => setSymbol2( e.target.value )}
                                >
                                    <option value="">Select a stock...</option>
                                    {companies.map( ( company ) => (
                                        <option key={company.symbol} value={company.symbol}>
                                            {company.symbol} - {company.name}
                                        </option>
                                    ) )}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col md={4} className="d-flex align-items-end">
                            <Button
                                variant="primary"
                                onClick={handleCompare}
                                disabled={loading || !symbol1 || !symbol2}
                                className="mb-3"
                            >
                                {loading ? <Spinner size="sm" className="me-2" /> : null}
                                Compare Stocks
                            </Button>
                        </Col>
                    </Row>

                    {error && (
                        <Alert variant="danger" dismissible onClose={() => setError( null )}>
                            {error}
                        </Alert>
                    )}
                </Card.Body>
            </Card>

            {comparison && (
                <>
                    <div className="comparison-container">
                        <Row>
                            <Col md={5}>
                                <Card className={`h-100 ${getWinnerClass( comparison.symbol1, comparison.better_performer )}`}>
                                    <Card.Header className="text-center">
                                        <h4>{comparison.symbol1}</h4>
                                        {comparison.better_performer === comparison.symbol1 && (
                                            <span className="badge bg-success">Better Performer</span>
                                        )}
                                    </Card.Header>
                                    <Card.Body>
                                        <Table borderless size="sm">
                                            <tbody>
                                                <tr>
                                                    <td>Current Price:</td>
                                                    <td className="text-end fw-bold">
                                                        {formatPrice( comparison.current_prices[comparison.symbol1] )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Period Return:</td>
                                                    <td className="text-end">
                                                        {formatPercentage( comparison.period_returns[comparison.symbol1] )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Volatility:</td>
                                                    <td className="text-end">
                                                        {( comparison.volatility[comparison.symbol1] * 100 ).toFixed( 2 )}%
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Avg Volume:</td>
                                                    <td className="text-end">
                                                        {formatNumber( comparison.avg_volume[comparison.symbol1] )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Period High:</td>
                                                    <td className="text-end">
                                                        {formatPrice( comparison.period_high[comparison.symbol1] )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Period Low:</td>
                                                    <td className="text-end">
                                                        {formatPrice( comparison.period_low[comparison.symbol1] )}
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </Table>
                                    </Card.Body>
                                </Card>
                            </Col>

                            <Col md={2} className="d-flex align-items-center justify-content-center">
                                <div className="vs-divider">VS</div>
                            </Col>

                            <Col md={5}>
                                <Card className={`h-100 ${getWinnerClass( comparison.symbol2, comparison.better_performer )}`}>
                                    <Card.Header className="text-center">
                                        <h4>{comparison.symbol2}</h4>
                                        {comparison.better_performer === comparison.symbol2 && (
                                            <span className="badge bg-success">Better Performer</span>
                                        )}
                                    </Card.Header>
                                    <Card.Body>
                                        <Table borderless size="sm">
                                            <tbody>
                                                <tr>
                                                    <td>Current Price:</td>
                                                    <td className="text-end fw-bold">
                                                        {formatPrice( comparison.current_prices[comparison.symbol2] )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Period Return:</td>
                                                    <td className="text-end">
                                                        {formatPercentage( comparison.period_returns[comparison.symbol2] )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Volatility:</td>
                                                    <td className="text-end">
                                                        {( comparison.volatility[comparison.symbol2] * 100 ).toFixed( 2 )}%
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Avg Volume:</td>
                                                    <td className="text-end">
                                                        {formatNumber( comparison.avg_volume[comparison.symbol2] )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Period High:</td>
                                                    <td className="text-end">
                                                        {formatPrice( comparison.period_high[comparison.symbol2] )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>Period Low:</td>
                                                    <td className="text-end">
                                                        {formatPrice( comparison.period_low[comparison.symbol2] )}
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </Table>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                    </div>

                    <Card className="mt-4">
                        <Card.Header>
                            <h5>Comparison Summary</h5>
                        </Card.Header>
                        <Card.Body>
                            <Row>
                                <Col md={6}>
                                    <p><strong>Comparison Period:</strong> {comparison.period_days} days</p>
                                    <p><strong>Better Performer:</strong>
                                        <span className="fw-bold text-success ms-2">{comparison.better_performer}</span>
                                    </p>
                                </Col>
                                <Col md={6}>
                                    {comparison.correlation !== null && (
                                        <p><strong>Correlation:</strong>
                                            <span className="ms-2">{( comparison.correlation * 100 ).toFixed( 2 )}%</span>
                                        </p>
                                    )}
                                    <p><strong>Comparison Date:</strong>
                                        <span className="ms-2">{new Date( comparison.comparison_date ).toLocaleDateString()}</span>
                                    </p>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </>
            )}
        </Container>
    );
};

export default Compare;