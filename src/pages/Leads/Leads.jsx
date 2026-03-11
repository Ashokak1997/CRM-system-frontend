import React, { useState, useEffect } from 'react';
import { Table, Button, Badge, Modal, Form, Spinner } from 'react-bootstrap';
import { getLeads, createLead, updateLead, deleteLead, updateLeadStatus, getAllUsers, convertLeadToCustomer } from '../../services/apiServices';

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentLeadId, setCurrentLeadId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    email: '',
    address: '',
    projectType: 'Residential',
    status: 'New',
    assignedTo: '',
    notes: ''
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [leadsData, usersData] = await Promise.all([getLeads(), getAllUsers()]);
      setLeads(leadsData);
      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching data', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      customerName: '',
      phone: '',
      email: '',
      address: '',
      projectType: 'Residential',
      status: 'New',
      assignedTo: '',
      notes: ''
    });
    setIsEditing(false);
    setCurrentLeadId(null);
  };

  const handleShowModal = (lead = null) => {
    if (lead) {
      setIsEditing(true);
      setCurrentLeadId(lead._id);
      setFormData({
        customerName: lead.customerName,
        phone: lead.phone,
        email: lead.email,
        address: lead.address,
        projectType: lead.projectType,
        status: lead.status,
        assignedTo: lead.assignedTo?._id || '',
        notes: lead.notes || ''
      });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const handleCloseModal = () => setShowModal(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = { ...formData };
      if (!submitData.assignedTo) delete submitData.assignedTo; // Don't send empty string if unassigned

      if (isEditing) {
        await updateLead(currentLeadId, submitData);
      } else {
        await createLead(submitData);
      }
      handleCloseModal();
      fetchInitialData(); // Refresh list
    } catch (error) {
      console.error('Error saving lead', error);
      alert('Failed to save lead. Please ensure all required fields are filled.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await deleteLead(id);
        fetchInitialData();
      } catch (error) {
        console.error('Error deleting lead', error);
      }
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateLeadStatus(id, { status: newStatus });
      fetchInitialData();
    } catch (error) {
      console.error('Error updating status', error);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'New': return <Badge bg="primary">New</Badge>;
      case 'Contacted': return <Badge bg="info">Contacted</Badge>;
      case 'Site Visit': return <Badge bg="warning" className="text-dark">Site Visit</Badge>;
      case 'Quote Sent': return <Badge bg="secondary">Quote Sent</Badge>;
      case 'Won': return <Badge bg="success">Won</Badge>;
      case 'Lost': return <Badge bg="danger">Lost</Badge>;
      default: return <Badge bg="light" className="text-dark">{status}</Badge>;
    }
  };

  const handleConvertLead = async (leadId) => {
    if (window.confirm('Convert this lead into a committed Customer? Proceeding will change their status to Won.')) {
      try {
        await convertLeadToCustomer(leadId);
        fetchInitialData(); // refresh UI
        alert('Lead successfully converted to Customer!');
      } catch (error) {
        console.error('Error converting lead', error);
        alert(error.response?.data?.message || 'Failed to convert lead.');
      }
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
        <h2>Leads Management</h2>
        <Button variant="primary" onClick={() => handleShowModal()}>Add New Lead</Button>
      </div>

      <Table striped bordered hover responsive className="shadow-sm bg-white">
        <thead className="table-dark">
          <tr>
            <th>Name</th>
            <th>Contact</th>
            <th>Project Type</th>
            <th>Status</th>
            <th>Assigned To</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {leads.length > 0 ? leads.map((lead) => (
            <tr key={lead._id}>
              <td>{lead.customerName}</td>
              <td>
                <small><div>{lead.phone}</div><div className="text-muted">{lead.email}</div></small>
              </td>
              <td>{lead.projectType}</td>
              <td>
                <Form.Select 
                  size="sm" 
                  value={lead.status} 
                  onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                  className="w-auto d-inline-block border-0 bg-transparent fw-bold"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Site Visit">Site Visit</option>
                  <option value="Quote Sent">Quote Sent</option>
                  <option value="Won">Won</option>
                  <option value="Lost">Lost</option>
                </Form.Select>
                <div>{getStatusBadge(lead.status)}</div>
              </td>
              <td>{lead.assignedTo?.name || <span className="text-muted">Unassigned</span>}</td>
              <td>
                <Button variant="outline-primary" size="sm" className="me-2 mb-1" onClick={() => handleShowModal(lead)}>Edit</Button>
                <Button variant="outline-danger" size="sm" className="me-2 mb-1" onClick={() => handleDelete(lead._id)}>Delete</Button>
                {lead.status !== 'Won' && lead.status !== 'Lost' && (
                  <Button variant="success" size="sm" className="mb-1" onClick={() => handleConvertLead(lead._id)}>
                    Convert
                  </Button>
                )}
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan="6" className="text-center py-4 text-muted">No leads found. Create your first lead!</td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* LEAD MODAL */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{isEditing ? 'Edit Lead' : 'Create New Lead'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Group>
                  <Form.Label>Customer Name</Form.Label>
                  <Form.Control type="text" name="customerName" value={formData.customerName} onChange={handleInputChange} required />
                </Form.Group>
              </div>
              <div className="col-md-6 mb-3">
                <Form.Group>
                  <Form.Label>Phone Number</Form.Label>
                  <Form.Control type="text" name="phone" value={formData.phone} onChange={handleInputChange} required />
                </Form.Group>
              </div>
              <div className="col-md-6 mb-3">
                <Form.Group>
                  <Form.Label>Email</Form.Label>
                  <Form.Control type="email" name="email" value={formData.email} onChange={handleInputChange} required />
                </Form.Group>
              </div>
              <div className="col-md-6 mb-3">
                <Form.Group>
                  <Form.Label>Project Type</Form.Label>
                  <Form.Select name="projectType" value={formData.projectType} onChange={handleInputChange} required>
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Renovation">Renovation</option>
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-12 mb-3">
                <Form.Group>
                  <Form.Label>Address</Form.Label>
                  <Form.Control type="text" name="address" value={formData.address} onChange={handleInputChange} required />
                </Form.Group>
              </div>
              <div className="col-md-6 mb-3">
                <Form.Group>
                  <Form.Label>Status</Form.Label>
                  <Form.Select name="status" value={formData.status} onChange={handleInputChange}>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Site Visit">Site Visit</option>
                    <option value="Quote Sent">Quote Sent</option>
                    <option value="Won">Won</option>
                    <option value="Lost">Lost</option>
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-6 mb-3">
                <Form.Group>
                  <Form.Label>Assign To Team Member</Form.Label>
                  <Form.Select name="assignedTo" value={formData.assignedTo} onChange={handleInputChange}>
                    <option value="">-- Unassigned --</option>
                    {users.map(user => (
                      <option key={user._id} value={user._id}>{user.name} ({user.role})</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-12 mb-3">
                <Form.Group>
                  <Form.Label>Notes</Form.Label>
                  <Form.Control as="textarea" rows={3} name="notes" value={formData.notes} onChange={handleInputChange} />
                </Form.Group>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>Cancel</Button>
            <Button variant="primary" type="submit">{isEditing ? 'Save Changes' : 'Create Lead'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

    </div>
  );
};

export default Leads;
