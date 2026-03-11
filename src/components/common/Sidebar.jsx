import React from 'react';
import { Nav } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <div className="sidebar bg-light min-vh-100 p-3">
      <Nav className="flex-column">
        <Nav.Link as={NavLink} to="/dashboard" className="mb-2 text-dark">
          Dashboard
        </Nav.Link>
        <Nav.Link as={NavLink} to="/leads" className="mb-2 text-dark">
          Leads
        </Nav.Link>
        <Nav.Link as={NavLink} to="/customers" className="mb-2 text-dark">
          Customers
        </Nav.Link>
        <Nav.Link as={NavLink} to="/projects" className="mb-2 text-dark">
          Projects
        </Nav.Link>
        <Nav.Link as={NavLink} to="/quotes" className="mb-2 text-dark">
          Quotes
        </Nav.Link>
        <Nav.Link as={NavLink} to="/payments" className="mb-2 text-dark">
          Payments
        </Nav.Link>
      </Nav>
    </div>
  );
};

export default Sidebar;
