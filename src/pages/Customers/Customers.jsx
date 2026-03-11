import React, { useState, useEffect } from 'react';
import { Table, Button, Spinner, Card } from 'react-bootstrap';
import { getCustomers } from '../../services/apiServices';
import { useNavigate } from 'react-router-dom';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch (error) {
      console.error('Error fetching customers', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center mt-5">
        <Spinner animation="border" role="status"><span className="visually-hidden">Loading...</span></Spinner>
      </div>
    );
  }

  return (
    <div className="pt-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Customer Repository</h2>
      </div>

      <Card className="shadow-sm border-0">
        <Card.Body className="p-0">
          <Table striped bordered hover responsive className="mb-0">
            <thead className="table-dark">
              <tr>
                <th>Customer Name</th>
                <th>Contact Information</th>
                <th>Address</th>
                <th>Original Project Type</th>
                <th>Customer Since</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.length > 0 ? customers.map((customer) => (
                <tr key={customer._id}>
                  <td className="fw-bold">{customer.name}</td>
                  <td>
                    <small>
                      <div><i className="bi bi-telephone"></i> {customer.phone}</div>
                      <div><i className="bi bi-envelope"></i> {customer.email}</div>
                    </small>
                  </td>
                  <td>{customer.address}</td>
                  <td>{customer.leadId?.projectType || 'Unknown'}</td>
                  <td>{new Date(customer.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Button 
                      variant="outline-info" 
                      size="sm" 
                      className="me-2 mb-1"
                      onClick={() => alert('Customer Profile view coming soon!')}
                    >
                      View Profile
                    </Button>
                    <Button 
                      variant="success" 
                      size="sm"
                      className="mb-1"
                      onClick={() => navigate('/projects', { state: { customerId: customer._id } })}
                    >
                      + New Project
                    </Button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    No customers found. Convert a Lead to a Customer to see them here!
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Customers;
