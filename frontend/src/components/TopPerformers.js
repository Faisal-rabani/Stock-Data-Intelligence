import React, { useState, useEffect } from 'react';
import { Card, Table, Badge, Spinner, Alert, ButtonGroup, Button } from 'react-bootstrap';
import { stockAPI } from '../services/api';

const TopPerformers = () => {
    const [performers, setPerformers] = useState( null );
    const [loading, setLoading] = useState( false );
    const [error, setError] = useState( null );
    const [period, setPeriod] = useState( 30 );

    useEffect( () => {
        loadTopPerformers();
    }, [period] );

    const loadTopPerformers = async () => {
        try {
            setLoading( true );
            setError( null );

            // This would be a new API endpoint we'd need to add
            const response = await fetch( `/api/top-performers?days=${period}` );
            const data = await response.json();

            if ( data.success ) {
                setPerformers( data.data );
            }
        } catch ( err ) {
            setError( 'Failed to load top performers' );
        } finally {
            setLoading( false );
        }
    };

    const formatPercentage = ( value ) => {
        const color = value >= 0 ? 'success' : 'danger';
        return (
            <Badge bg={color}>
                {value >= 0 ? '+' : ''}{value.toFixed( 2 )}%
            </Badge>
        );
    };

    const formatPrice = ( price ) => {
        return new Intl.NumberFormat( 'en-IN', {
            style: 'currency',
            currency: 'INR'
        } ).format( price );
    };

    return (
        <Card className="mb-4">
            <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">📊 Top Performers</h5>
                <ButtonGroup size="sm">
                    <Button
                        variant={period === 7 ? 'primary' : 'outline-primary'}
                        onClick={() => setPeriod( 7 )}
                    >
                        7D
                    </Button>
                    <Button
                        variant={period === 30 ? 'primary' : 'outline-primary'}
                        onClick={() => setPeriod( 30 )}
                    >
                        30D
                    </Button>
                    <Button
                        variant={period === 90 ? 'primary' : 'outline-primary'}
                        onClick={() => setPeriod( 90 )}
                    >
                        90D
                    </Button>
                </ButtonGroup>
            </Card.Header>

            <Card.Body>
                {loading && (
                    <div className="text-center py-3">
                        <Spinner animation="border" size="sm" />
                    </div>
                )}

                {error && (
                    <Alert variant="danger" className="mb-0">
                        {error}
                    </Alert>
                )}

                {performers && (
                    <div className="row">
                        <div className="col-md-6">
                            <h6 className="text-success">🚀 Top Gainers</h6>
                            <Table size="sm" hover>
                                <thead>
                                    <tr>
                                        <th>Symbol</th>
                                        <th>Price</th>
                                        <th>Return</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {performers.top_gainers?.slice( 0, 5 ).map( ( stock, index ) => (
                                        <tr key={stock.symbol}>
                                            <td>
                                                <strong>{stock.symbol}</strong>
                                                <br />
                                                <small className="text-muted">{stock.name}</small>
                                            </td>
                                            <td>{formatPrice( stock.current_price )}</td>
                                            <td>{formatPercentage( stock.return )}</td>
                                        </tr>
                                    ) )}
                                </tbody>
                            </Table>
                        </div>

                        <div className="col-md-6">
                            <h6 className="text-danger">📉 Top Losers</h6>
                            <Table size="sm" hover>
                                <thead>
                                    <tr>
                                        <th>Symbol</th>
                                        <th>Price</th>
                                        <th>Return</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {performers.top_losers?.slice( 0, 5 ).map( ( stock, index ) => (
                                        <tr key={stock.symbol}>
                                            <td>
                                                <strong>{stock.symbol}</strong>
                                                <br />
                                                <small className="text-muted">{stock.name}</small>
                                            </td>
                                            <td>{formatPrice( stock.current_price )}</td>
                                            <td>{formatPercentage( stock.return )}</td>
                                        </tr>
                                    ) )}
                                </tbody>
                            </Table>
                        </div>
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};

export default TopPerformers;