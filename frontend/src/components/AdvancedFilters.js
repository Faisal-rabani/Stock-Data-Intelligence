import React, { useState } from 'react';
import { Card, Form, Row, Col, Button, Badge } from 'react-bootstrap';

const AdvancedFilters = ( { onFilterChange, companies } ) => {
    const [filters, setFilters] = useState( {
        period: '30',
        minPrice: '',
        maxPrice: '',
        minVolume: '',
        volatilityRange: 'all',
        returnRange: 'all',
        sector: 'all'
    } );

    const handleFilterChange = ( key, value ) => {
        const newFilters = { ...filters, [key]: value };
        setFilters( newFilters );
        onFilterChange( newFilters );
    };

    const clearFilters = () => {
        const defaultFilters = {
            period: '30',
            minPrice: '',
            maxPrice: '',
            minVolume: '',
            volatilityRange: 'all',
            returnRange: 'all',
            sector: 'all'
        };
        setFilters( defaultFilters );
        onFilterChange( defaultFilters );
    };

    const getActiveFiltersCount = () => {
        return Object.entries( filters ).filter( ( [key, value] ) => {
            if ( key === 'period' ) return value !== '30';
            return value !== '' && value !== 'all';
        } ).length;
    };

    return (
        <Card className="mb-4">
            <Card.Header className="d-flex justify-content-between align-items-center">
                <div>
                    <h6 className="mb-0">🔍 Advanced Filters</h6>
                    {getActiveFiltersCount() > 0 && (
                        <Badge bg="primary" className="ms-2">
                            {getActiveFiltersCount()} active
                        </Badge>
                    )}
                </div>
                <Button variant="outline-secondary" size="sm" onClick={clearFilters}>
                    Clear All
                </Button>
            </Card.Header>
            <Card.Body>
                <Row>
                    <Col md={3}>
                        <Form.Group className="mb-3">
                            <Form.Label>Time Period</Form.Label>
                            <Form.Select
                                value={filters.period}
                                onChange={( e ) => handleFilterChange( 'period', e.target.value )}
                            >
                                <option value="7">Last 7 days</option>
                                <option value="30">Last 30 days</option>
                                <option value="90">Last 90 days</option>
                                <option value="365">Last 1 year</option>
                            </Form.Select>
                        </Form.Group>
                    </Col>

                    <Col md={3}>
                        <Form.Group className="mb-3">
                            <Form.Label>Price Range</Form.Label>
                            <div className="d-flex">
                                <Form.Control
                                    type="number"
                                    placeholder="Min ₹"
                                    value={filters.minPrice}
                                    onChange={( e ) => handleFilterChange( 'minPrice', e.target.value )}
                                    size="sm"
                                />
                                <span className="mx-2 align-self-center">-</span>
                                <Form.Control
                                    type="number"
                                    placeholder="Max ₹"
                                    value={filters.maxPrice}
                                    onChange={( e ) => handleFilterChange( 'maxPrice', e.target.value )}
                                    size="sm"
                                />
                            </div>
                        </Form.Group>
                    </Col>

                    <Col md={3}>
                        <Form.Group className="mb-3">
                            <Form.Label>Min Volume</Form.Label>
                            <Form.Control
                                type="number"
                                placeholder="Min volume"
                                value={filters.minVolume}
                                onChange={( e ) => handleFilterChange( 'minVolume', e.target.value )}
                            />
                        </Form.Group>
                    </Col>

                    <Col md={3}>
                        <Form.Group className="mb-3">
                            <Form.Label>Volatility</Form.Label>
                            <Form.Select
                                value={filters.volatilityRange}
                                onChange={( e ) => handleFilterChange( 'volatilityRange', e.target.value )}
                            >
                                <option value="all">All</option>
                                <option value="low">Low (&lt; 2%)</option>
                                <option value="medium">Medium (2-5%)</option>
                                <option value="high">High (&gt; 5%)</option>
                            </Form.Select>
                        </Form.Group>
                    </Col>
                </Row>

                <Row>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Return Range</Form.Label>
                            <Form.Select
                                value={filters.returnRange}
                                onChange={( e ) => handleFilterChange( 'returnRange', e.target.value )}
                            >
                                <option value="all">All Returns</option>
                                <option value="positive">Positive Returns</option>
                                <option value="negative">Negative Returns</option>
                                <option value="high-positive">High Positive (&gt; 5%)</option>
                                <option value="high-negative">High Negative (&lt; -5%)</option>
                            </Form.Select>
                        </Form.Group>
                    </Col>

                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Sector</Form.Label>
                            <Form.Select
                                value={filters.sector}
                                onChange={( e ) => handleFilterChange( 'sector', e.target.value )}
                            >
                                <option value="all">All Sectors</option>
                                <option value="technology">Technology</option>
                                <option value="banking">Banking</option>
                                <option value="automotive">Automotive</option>
                                <option value="fmcg">FMCG</option>
                                <option value="telecom">Telecom</option>
                                <option value="energy">Energy</option>
                            </Form.Select>
                        </Form.Group>
                    </Col>
                </Row>

                {getActiveFiltersCount() > 0 && (
                    <div className="mt-3">
                        <h6>Active Filters:</h6>
                        <div className="d-flex flex-wrap gap-2">
                            {filters.period !== '30' && (
                                <Badge bg="secondary">
                                    Period: {filters.period} days
                                    <button
                                        className="btn-close btn-close-white ms-2"
                                        style={{ fontSize: '0.6em' }}
                                        onClick={() => handleFilterChange( 'period', '30' )}
                                    ></button>
                                </Badge>
                            )}
                            {filters.minPrice && (
                                <Badge bg="secondary">
                                    Min Price: ₹{filters.minPrice}
                                    <button
                                        className="btn-close btn-close-white ms-2"
                                        style={{ fontSize: '0.6em' }}
                                        onClick={() => handleFilterChange( 'minPrice', '' )}
                                    ></button>
                                </Badge>
                            )}
                            {filters.maxPrice && (
                                <Badge bg="secondary">
                                    Max Price: ₹{filters.maxPrice}
                                    <button
                                        className="btn-close btn-close-white ms-2"
                                        style={{ fontSize: '0.6em' }}
                                        onClick={() => handleFilterChange( 'maxPrice', '' )}
                                    ></button>
                                </Badge>
                            )}
                            {filters.volatilityRange !== 'all' && (
                                <Badge bg="secondary">
                                    Volatility: {filters.volatilityRange}
                                    <button
                                        className="btn-close btn-close-white ms-2"
                                        style={{ fontSize: '0.6em' }}
                                        onClick={() => handleFilterChange( 'volatilityRange', 'all' )}
                                    ></button>
                                </Badge>
                            )}
                            {filters.returnRange !== 'all' && (
                                <Badge bg="secondary">
                                    Returns: {filters.returnRange}
                                    <button
                                        className="btn-close btn-close-white ms-2"
                                        style={{ fontSize: '0.6em' }}
                                        onClick={() => handleFilterChange( 'returnRange', 'all' )}
                                    ></button>
                                </Badge>
                            )}
                        </div>
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};

export default AdvancedFilters;