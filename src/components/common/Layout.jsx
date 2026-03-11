import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import TopNavbar from './TopNavbar';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
  return (
    <>
      <TopNavbar />
      <Container fluid>
        <Row>
          <Col md={2} className="d-none d-md-block bg-light sidebar">
            <Sidebar />
          </Col>
          <Col md={10} className="ms-sm-auto px-md-4">
            <main>{children}</main>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Layout;
