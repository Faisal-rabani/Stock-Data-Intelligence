import React from 'react';
import { Navbar as BootstrapNavbar, Nav, Container } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
    const location = useLocation();

    return (
        <BootstrapNavbar bg="dark" variant="dark" expand="lg" sticky="top">
            <Container>
                <BootstrapNavbar.Brand as={Link} to="/">
                    📈 Stock Dashboard
                </BootstrapNavbar.Brand>

                <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
                <BootstrapNavbar.Collapse id="basic-navbar-nav">
                    <Nav className="me-auto">
                        <Nav.Link
                            as={Link}
                            to="/"
                            active={location.pathname === '/'}
                        >
                            Dashboard
                        </Nav.Link>
                        <Nav.Link
                            as={Link}
                            to="/compare"
                            active={location.pathname === '/compare'}
                        >
                            Compare Stocks
                        </Nav.Link>
                    </Nav>

                    <Nav>
                        <Nav.Link
                            href="https://github.com/Faisal-rabani/Stock-Data-Intelligence"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            GitHub
                        </Nav.Link>
                    </Nav>
                </BootstrapNavbar.Collapse>
            </Container>
        </BootstrapNavbar>
    );
};

export default Navbar;