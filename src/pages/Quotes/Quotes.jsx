import React, { useState, useEffect } from 'react';
import { Table, Button, Badge, Modal, Form, Spinner, Row, Col, Card } from 'react-bootstrap';
import { getQuotes, createQuote, updateQuoteStatus, deleteQuote, getCustomers, getLeads } from '../../services/apiServices';

const Quotes = () => {
  const [quotes, setQuotes] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    customerId: '',
    leadId: '',
    notes: '',
    validUntil: ''
  });

  // Dynamic Quote Items State
  const [items, setItems] = useState([
    { description: '', quantity: 1, unitPrice: 0 }
  ]);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [quotesData, customersData, leadsData] = await Promise.all([
        getQuotes(),
        getCustomers(),
        getLeads()
      ]);
      setQuotes(quotesData);
      setCustomers(customersData);
      
      // Filter leads to only show those that are NOT won/lost to keep the dropdown clean
      const activeLeads = leadsData.filter(l => l.status !== 'Won' && l.status !== 'Lost');
      setLeads(activeLeads);
    } catch (error) {
      console.error('Error fetching data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleShowModal = () => {
    setFormData({
      customerId: '',
      leadId: '',
      notes: '',
      validUntil: new Date(new Date().setDate(new Date().getDate() + 14)).toISOString().split('T')[0] // Default exactly 14 days valid
    });
    setItems([{ description: '', quantity: 1, unitPrice: 0 }]);
    setShowModal(true);
  };

  const handleCloseModal = () => setShowModal(false);

  // Auto-clear lead if customer is picked, and vice versa
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let newFormData = { ...formData, [name]: value };
    if (name === 'customerId' && value !== '') newFormData.leadId = '';
    if (name === 'leadId' && value !== '') newFormData.customerId = '';
    setFormData(newFormData);
  };

  // Quote Item Handlers
  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const addItemRow = () => {
    setItems([...items, { description: '', quantity: 1, unitPrice: 0 }]);
  };

  const removeItemRow = (index) => {
    if (items.length === 1) return; // Must have at least one item
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customerId && !formData.leadId) {
      return alert('You must attach this quote to either a Customer or a Lead');
    }
    
    // Filter out completely empty rows
    const validItems = items.filter(item => item.description.trim() !== '' && item.unitPrice >= 0 && item.quantity > 0);
    if (validItems.length === 0) {
      return alert('You must add at least one valid item with a description, positive quantity and price.');
    }

    try {
      await createQuote({ ...formData, items: validItems });
      handleCloseModal();
      fetchInitialData();
    } catch (error) {
      console.error('Error saving quote', error);
      alert('Failed to generate quote. Ensure all fields are filled.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this Quote completely?')) {
      try {
        await deleteQuote(id);
        fetchInitialData();
      } catch (error) {
        console.error('Error deleting quote', error);
      }
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateQuoteStatus(id, { status: newStatus });
      fetchInitialData();
    } catch (error) {
      console.error('Error updating status', error);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Draft': return <Badge bg="secondary">Draft</Badge>;
      case 'Sent': return <Badge bg="info">Sent to Client</Badge>;
      case 'Accepted': return <Badge bg="success">Accepted</Badge>;
      case 'Rejected': return <Badge bg="danger">Rejected</Badge>;
      default: return <Badge bg="light" className="text-dark">{status}</Badge>;
    }
  };

  // Calculate live modal totals
  const liveSubTotal = items.reduce((acc, curr) => acc + (curr.quantity * curr.unitPrice), 0);
  const liveTax = liveSubTotal * 0.10;
  const liveGrandTotal = liveSubTotal + liveTax;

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
        <h2>Quote Generator</h2>
        <Button variant="primary" onClick={handleShowModal}>Build New Quote</Button>
      </div>

      <Table striped bordered hover responsive className="shadow-sm bg-white">
        <thead className="table-dark">
          <tr>
            <th>Quote #</th>
            <th>Client</th>
            <th>Creation Date</th>
            <th>Total Value</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {quotes.length > 0 ? quotes.map((quote) => {
            const clientName = quote.customerId ? quote.customerId.name : (quote.leadId ? quote.leadId.customerName : 'Unknown Client');
            const clientType = quote.customerId ? 'Customer' : 'Lead';

            return (
              <tr key={quote._id}>
                <td className="fw-bold text-primary">{quote.quoteNumber}</td>
                <td>
                  <div>{clientName}</div>
                  <Badge bg="light" text="dark" className="border">{clientType}</Badge>
                </td>
                <td>{new Date(quote.createdAt).toLocaleDateString()}</td>
                <td className="fw-bold">${quote.grandTotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                <td>
                  <Form.Select 
                    size="sm" 
                    value={quote.status} 
                    onChange={(e) => handleStatusChange(quote._id, e.target.value)}
                    className="w-auto d-inline-block border-0 bg-transparent fw-bold"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Sent">Sent</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Rejected">Rejected</option>
                  </Form.Select>
                  <div className="mt-1">{getStatusBadge(quote.status)}</div>
                </td>
                <td>
                  <Button variant="outline-danger" size="sm" onClick={() => handleDelete(quote._id)}>Delete</Button>
                </td>
              </tr>
            );
          }) : (
            <tr>
              <td colSpan="6" className="text-center py-5 text-muted">No quote history found. Create your first quote!</td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* QUOTE BUILDER MODAL */}
      <Modal show={showModal} onHide={handleCloseModal} size="xl">
        <Modal.Header closeButton className="bg-light">
          <Modal.Title>Generate Quote</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body className="bg-light">
            <Card className="mb-4 border-0 shadow-sm">
              <Card.Body>
                <h5 className="mb-3 text-primary">Client Details</h5>
                <Row>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>Attach to Customer</Form.Label>
                      <Form.Select name="customerId" value={formData.customerId} onChange={handleInputChange} disabled={!!formData.leadId}>
                        <option value="">-- Select Existing Customer --</option>
                        {customers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </Form.Select>
                      <Form.Text className="text-muted">Or select a Lead instead</Form.Text>
                    </Form.Group>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label>Attach to Lead (Prospect)</Form.Label>
                      <Form.Select name="leadId" value={formData.leadId} onChange={handleInputChange} disabled={!!formData.customerId}>
                        <option value="">-- Select Prospective Lead --</option>
                        {leads.map(l => <option key={l._id} value={l._id}>{l.customerName}</option>)}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Valid Until</Form.Label>
                      <Form.Control type="date" name="validUntil" value={formData.validUntil} onChange={handleInputChange} required />
                    </Form.Group>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            <Card className="border-0 shadow-sm">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="text-primary mb-0">Itemized Breakdown</h5>
                  <Button variant="outline-success" size="sm" onClick={addItemRow}>+ Add Line Item</Button>
                </div>
                
                {items.map((item, index) => (
                  <Row key={index} className="align-items-center mb-3 pb-3 border-bottom">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className={index > 0 ? 'd-none' : ''}>Description</Form.Label>
                        <Form.Control 
                          type="text" 
                          placeholder="Interior Design Consultation, Materials, etc..." 
                          value={item.description} 
                          onChange={(e) => handleItemChange(index, 'description', e.target.value)} 
                          required 
                        />
                      </Form.Group>
                    </Col>
                    <Col md={2}>
                      <Form.Group>
                        <Form.Label className={index > 0 ? 'd-none' : ''}>Quantity</Form.Label>
                        <Form.Control 
                          type="number" 
                          min="1" 
                          value={item.quantity} 
                          onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))} 
                          required 
                        />
                      </Form.Group>
                    </Col>
                    <Col md={3}>
                      <Form.Group>
                        <Form.Label className={index > 0 ? 'd-none' : ''}>Unit Price ($)</Form.Label>
                        <Form.Control 
                          type="number" 
                          min="0" 
                          step="0.01" 
                          value={item.unitPrice} 
                          onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))} 
                          required 
                        />
                      </Form.Group>
                    </Col>
                    <Col md={1} className={index === 0 ? 'mt-4 pt-1' : ''}>
                      <Button variant="outline-danger" size="sm" onClick={() => removeItemRow(index)} disabled={items.length === 1}>
                        <i className="bi bi-x-lg"></i>
                      </Button>
                    </Col>
                  </Row>
                ))}

                <Row className="mt-4">
                  <Col md={{ span: 5, offset: 7 }}>
                    <div className="d-flex justify-content-between mb-2">
                       <span className="text-muted">Subtotal:</span>
                       <strong>${liveSubTotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</strong>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                       <span className="text-muted">Tax (10%):</span>
                       <strong>${liveTax.toLocaleString(undefined, {minimumFractionDigits: 2})}</strong>
                    </div>
                    <hr/>
                    <div className="d-flex justify-content-between fs-5 text-primary">
                       <strong>Grand Total:</strong>
                       <strong>${liveGrandTotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</strong>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>Cancel</Button>
            <Button variant="primary" type="submit">Submit Quote</Button>
          </Modal.Footer>
        </Form>
      </Modal>

    </div>
  );
};

export default Quotes;
