import React, { useState, useEffect } from 'react';
import { Table, Button, Badge, Modal, Form, Spinner, Row, Col, Card } from 'react-bootstrap';
import { getPayments, recordPayment, updatePaymentStatus, deletePayment, getCustomers, getProjects } from '../../services/apiServices';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    customerId: '',
    projectId: '',
    amount: '',
    paymentMethod: 'Bank Transfer',
    paymentDate: new Date().toISOString().split('T')[0],
    notes: '',
    status: 'Completed'
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [paymentsData, customersData, projectsData] = await Promise.all([
        getPayments(),
        getCustomers(),
        getProjects()
      ]);
      setPayments(paymentsData);
      setCustomers(customersData);
      setProjects(projectsData);
    } catch (error) {
      console.error('Error fetching data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleShowModal = () => {
    setFormData({
      customerId: '',
      projectId: '',
      amount: '',
      paymentMethod: 'Bank Transfer',
      paymentDate: new Date().toISOString().split('T')[0],
      notes: '',
      status: 'Completed'
    });
    setShowModal(true);
  };

  const handleCloseModal = () => setShowModal(false);

  // Automatically filter projects based on the selected customer to prevent mismatching
  const filteredProjects = formData.customerId 
    ? projects.filter(p => p.customerId?._id === formData.customerId)
    : projects;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // Reset project selection if customer drastically changes
    if (name === 'customerId') {
      setFormData({ ...formData, customerId: value, projectId: '' });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.amount <= 0) return alert('Payment amount must be greater than zero.');
      
      await recordPayment({
         ...formData,
         amount: Number(formData.amount)
      });
      handleCloseModal();
      fetchInitialData();
    } catch (error) {
      console.error('Error recording payment', error);
      alert('Failed to record payment. Please ensure all required fields are filled.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('WARNING: Are you sure you wish to delete this payment record? This will alter financial histories forever.')) {
      try {
        await deletePayment(id);
        fetchInitialData();
      } catch (error) {
        console.error('Error deleting payment', error);
      }
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updatePaymentStatus(id, { status: newStatus });
      fetchInitialData();
    } catch (error) {
      console.error('Error updating status', error);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending': return <Badge bg="warning" className="text-dark">Pending</Badge>;
      case 'Completed': return <Badge bg="success">Completed</Badge>;
      case 'Refunded': return <Badge bg="secondary">Refunded</Badge>;
      case 'Failed': return <Badge bg="danger">Failed</Badge>;
      default: return <Badge bg="light" className="text-dark">{status}</Badge>;
    }
  };

  const getMethodIcon = (method) => {
    switch (method) {
      case 'Credit Card': return <i className="bi bi-credit-card mx-1 text-primary"></i>;
      case 'Bank Transfer': return <i className="bi bi-bank mx-1 text-info"></i>;
      case 'Cash': return <i className="bi bi-cash-stack mx-1 text-success"></i>;
      case 'Check': return <i className="bi bi-wallet2 mx-1 text-secondary"></i>;
      default: return null;
    }
  };

  // Calculate top-level metrics
  const totalRevenue = payments
    .filter(p => p.status === 'Completed')
    .reduce((acc, curr) => acc + curr.amount, 0);

  if (loading) {
    return (
      <div className="d-flex justify-content-center mt-5">
        <Spinner animation="border" role="status" />
      </div>
    );
  }

  return (
    <div className="pt-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Payment Records</h2>
        <Button variant="success" onClick={handleShowModal}><i className="bi bi-plus-lg"></i> Record Payment</Button>
      </div>

      <Row className="mb-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 bg-primary text-white">
            <Card.Body>
              <h6 className="text-uppercase mb-2 opacity-75">Incoming Revenue</h6>
              <h2 className="mb-0">${totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2})}</h2>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="shadow-sm border-0">
        <Card.Body className="p-0">
          <Table striped bordered hover responsive className="mb-0">
            <thead className="table-dark">
              <tr>
                <th>Date</th>
                <th>Client</th>
                <th>Project</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.length > 0 ? payments.map((payment) => (
                <tr key={payment._id}>
                  <td>{new Date(payment.paymentDate).toLocaleDateString()}</td>
                  <td className="fw-bold">{payment.customerId?.name || 'Unknown'}</td>
                  <td>{payment.projectId?.projectName || '--'}</td>
                  <td>
                    {getMethodIcon(payment.paymentMethod)} 
                    <small className="text-muted">{payment.paymentMethod}</small>
                  </td>
                  <td className="fw-bold text-success">${payment.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                  <td>
                    <Form.Select 
                      size="sm" 
                      value={payment.status} 
                      onChange={(e) => handleStatusChange(payment._id, e.target.value)}
                      className="w-auto d-inline-block border-0 bg-transparent fw-bold"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Completed">Completed</option>
                      <option value="Refunded">Refunded</option>
                      <option value="Failed">Failed</option>
                    </Form.Select>
                    <div className="mt-1">{getStatusBadge(payment.status)}</div>
                  </td>
                  <td>
                    <Button variant="outline-danger" size="sm" onClick={() => handleDelete(payment._id)}><i className="bi bi-trash"></i></Button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-muted">No payments recorded in the system yet.</td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* RECORD PAYMENT MODAL */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Log Incoming Payment</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label>Received From (Client) <span className="text-danger">*</span></Form.Label>
                  <Form.Select name="customerId" value={formData.customerId} onChange={handleInputChange} required>
                    <option value="">-- Select Verified Customer --</option>
                    {customers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label>Towards Project <span className="text-danger">*</span></Form.Label>
                  <Form.Select name="projectId" value={formData.projectId} onChange={handleInputChange} required disabled={!formData.customerId}>
                    <option value="">-- Apply to Project --</option>
                    {filteredProjects.map(p => (
                      <option key={p._id} value={p._id}>{p.projectName} ({p.status})</option>
                    ))}
                  </Form.Select>
                  {!formData.customerId && <Form.Text className="text-muted">Please select client first</Form.Text>}
                </Form.Group>
              </Col>

              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label>Payment Amount ($) <span className="text-danger">*</span></Form.Label>
                  <Form.Control type="number" step="0.01" min="0" name="amount" value={formData.amount} onChange={handleInputChange} required />
                </Form.Group>
              </Col>

              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label>Payment Method <span className="text-danger">*</span></Form.Label>
                  <Form.Select name="paymentMethod" value={formData.paymentMethod} onChange={handleInputChange} required>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Check">Check</option>
                    <option value="Cash">Cash</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label>Date Received</Form.Label>
                  <Form.Control type="date" name="paymentDate" value={formData.paymentDate} onChange={handleInputChange} required />
                </Form.Group>
              </Col>

              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label>Initial Clearance Status</Form.Label>
                  <Form.Select name="status" value={formData.status} onChange={handleInputChange}>
                    <option value="Completed">Completed / Cleared</option>
                    <option value="Pending">Pending / In Transit</option>
                    <option value="Failed">Failed / Bounced</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={12}>
                <Form.Group>
                  <Form.Label>Internal Accounting Notes</Form.Label>
                  <Form.Control as="textarea" rows={2} name="notes" value={formData.notes} onChange={handleInputChange} placeholder="Check numbers, transaction IDs, stripe references..." />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>Cancel</Button>
            <Button variant="success" type="submit">Complete Record</Button>
          </Modal.Footer>
        </Form>
      </Modal>

    </div>
  );
};

export default Payments;
