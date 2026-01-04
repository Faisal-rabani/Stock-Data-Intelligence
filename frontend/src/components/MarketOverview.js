import React, { useState, useEffect } from 'react';
import { Card, Row, Col, ProgressBar, Badge } from 'react-bootstrap';

const MarketOverview = ( { companies, stockData } ) => {
    const [marketStats, setMarketStats] = useState( null );

    useEffect( () => {
        if ( companies && companies.length > 0 ) {
            calculateMarketStats();
        }
    }, [companies, stockData] );

    const calculateMarketStats = () => {
        // Mock market statistics - in real app, this would come from API
        const stats = {
            totalCompanies: companies.length,
            gainers: Math.floor( companies.length * 0.6 ),
            losers: Math.floor( companies.length * 0.3 ),
            unchanged: companies.length - Math.floor( companies.length * 0.6 ) - Math.floor( companies.length * 0.3 ),
            avgVolatility: 2.45,
            marketSentiment: 'Bullish',
            topSector: 'Technology',
            marketCap: '₹45.2L Cr'
        };

        setMarketStats( stats );
    };

    const getSentimentColor = ( sentiment ) => {
        switch ( sentiment ) {
            case 'Bullish': return 'success';
            case 'Bearish': return 'danger';
            default: return 'warning';
        }
    };

    if ( !marketStats ) return null;

    return (
        <Card className="mb-4">
            <Card.Header>
                <h5 className="mb-0">🏛️ Market Overview</h5>
            </Card.Header>
            <Card.Body>
                <Row>
                    <Col md={3}>
                        <div className="text-center">
                            <h4 className="text-primary">{marketStats.totalCompanies}</h4>
                            <small className="text-muted">Total Companies</small>
                        </div>
                    </Col>
                    <Col md={3}>
                        <div className="text-center">
                            <h4 className="text-success">{marketStats.gainers}</h4>
                            <small className="text-muted">Gainers</small>
                        </div>
                    </Col>
                    <Col md={3}>
                        <div className="text-center">
                            <h4 className="text-danger">{marketStats.losers}</h4>
                            <small className="text-muted">Losers</small>
                        </div>
                    </Col>
                    <Col md={3}>
                        <div className="text-center">
                            <h4 className="text-secondary">{marketStats.unchanged}</h4>
                            <small className="text-muted">Unchanged</small>
                        </div>
                    </Col>
                </Row>

                <hr />

                <Row>
                    <Col md={6}>
                        <div className="mb-3">
                            <div className="d-flex justify-content-between">
                                <span>Market Sentiment</span>
                                <Badge bg={getSentimentColor( marketStats.marketSentiment )}>
                                    {marketStats.marketSentiment}
                                </Badge>
                            </div>
                        </div>

                        <div className="mb-3">
                            <div className="d-flex justify-content-between">
                                <span>Avg Volatility</span>
                                <span>{marketStats.avgVolatility}%</span>
                            </div>
                            <ProgressBar
                                now={marketStats.avgVolatility * 10}
                                variant={marketStats.avgVolatility > 3 ? 'danger' : 'success'}
                                style={{ height: '6px' }}
                            />
                        </div>
                    </Col>

                    <Col md={6}>
                        <div className="mb-3">
                            <div className="d-flex justify-content-between">
                                <span>Top Sector</span>
                                <Badge bg="info">{marketStats.topSector}</Badge>
                            </div>
                        </div>

                        <div className="mb-3">
                            <div className="d-flex justify-content-between">
                                <span>Market Cap</span>
                                <span className="fw-bold">{marketStats.marketCap}</span>
                            </div>
                        </div>
                    </Col>
                </Row>

                <div className="mt-3">
                    <div className="d-flex justify-content-between align-items-center">
                        <span>Market Distribution</span>
                    </div>
                    <ProgressBar className="mt-2">
                        <ProgressBar
                            variant="success"
                            now={( marketStats.gainers / marketStats.totalCompanies ) * 100}
                            key={1}
                        />
                        <ProgressBar
                            variant="danger"
                            now={( marketStats.losers / marketStats.totalCompanies ) * 100}
                            key={2}
                        />
                        <ProgressBar
                            variant="secondary"
                            now={( marketStats.unchanged / marketStats.totalCompanies ) * 100}
                            key={3}
                        />
                    </ProgressBar>
                    <div className="d-flex justify-content-between mt-1">
                        <small className="text-success">
                            {( ( marketStats.gainers / marketStats.totalCompanies ) * 100 ).toFixed( 1 )}% Gainers
                        </small>
                        <small className="text-danger">
                            {( ( marketStats.losers / marketStats.totalCompanies ) * 100 ).toFixed( 1 )}% Losers
                        </small>
                        <small className="text-secondary">
                            {( ( marketStats.unchanged / marketStats.totalCompanies ) * 100 ).toFixed( 1 )}% Unchanged
                        </small>
                    </div>
                </div>
            </Card.Body>
        </Card>
    );
};

export default MarketOverview;