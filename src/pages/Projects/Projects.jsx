import React, { useState, useEffect } from 'react';
import { Table, Button, Badge, Modal, Form, Spinner, Row, Col, Card } from 'react-bootstrap';
import { getProjects, createProject, updateProject, deleteProject, getCustomers, getAllUsers } from '../../services/apiServices';
import { useLocation } from 'react-router-dom';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Router Location Hook (used to auto-populate customer if navigating from Customer page)
  const location = useLocation();
  const preSelectedCustomerId = location.state?.customerId || '';

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    projectName: '',
    customerId: preSelectedCustomerId,
    projectManager: '',
    status: 'Planning',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchInitialData();
    // Auto-open modal if navigating from 'New Project' button on Customer Page
    if (preSelectedCustomerId) {
      handleShowModal();
    }
    // eslint-disable-next-line
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [projectsData, customersData, usersData] = await Promise.all([
        getProjects(),
        getCustomers(),
        getAllUsers()
      ]);
      setProjects(projectsData);
      setCustomers(customersData);
      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching data', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      projectName: '',
      customerId: '',
      projectManager: '',
      status: 'Planning',
      startDate: '',
      endDate: ''
    });
    setIsEditing(false);
    setCurrentProjectId(null);
  };

  const handleShowModal = (project = null) => {
    if (project) {
      setIsEditing(true);
      setCurrentProjectId(project._id);
      setFormData({
        projectName: project.projectName,
        customerId: project.customerId?._id || '',
        projectManager: project.projectManager?._id || '',
        status: project.status,
        startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '',
        endDate: project.endDate ? new Date(project.endDate).toISOString().split('T')[0] : ''
      });
    } else {
      if (!isEditing && !preSelectedCustomerId) resetForm();
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    // Clear out pre-selected state if modal closes
    window.history.replaceState({}, document.title);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await updateProject(currentProjectId, formData);
      } else {
        await createProject(formData);
      }
      handleCloseModal();
      fetchInitialData();
    } catch (error) {
      console.error('Error saving project', error);
      alert(error.response?.data?.message || 'Failed to save project. Ensure all required fields are filled.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this project forever?')) {
      try {
        await deleteProject(id);
        fetchInitialData();
      } catch (error) {
        console.error('Error deleting project', error);
      }
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateProject(id, { status: newStatus });
      fetchInitialData();
    } catch (error) {
      console.error('Error updating status', error);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Planning': return <Badge bg="info">Planning</Badge>;
      case 'In Progress': return <Badge bg="primary">In Progress</Badge>;
      case 'Completed': return <Badge bg="success">Completed</Badge>;
      case 'On Hold': return <Badge bg="warning" className="text-dark">On Hold</Badge>;
      default: return <Badge bg="light" className="text-dark">{status}</Badge>;
    }
  };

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
        <h2>Projects Desk</h2>
        <Button variant="primary" onClick={() => handleShowModal()}>Open New Project</Button>
      </div>

      <Row>
        {projects.length > 0 ? projects.map((project) => (
          <Col md={6} xl={4} key={project._id} className="mb-4">
            <Card className="shadow-sm border-0 h-100">
              <Card.Header className="bg-white d-flex justify-content-between align-items-center border-bottom-0 pt-3">
                <h5 className="mb-0 text-truncate" style={{maxWidth: '70%'}}>{project.projectName}</h5>
                {getStatusBadge(project.status)}
              </Card.Header>
              <Card.Body>
                <div className="mb-2">
                  <small className="text-muted d-block">Client</small>
                  <strong>{project.customerId?.name || 'Unknown'}</strong>
                </div>
                <div className="mb-2">
                  <small className="text-muted d-block">Project Manager</small>
                  <span><i className="bi bi-person-badge"></i> {project.projectManager?.name || 'Unassigned'}</span>
                </div>
                <Row className="mb-3">
                  <Col xs={6}>
                    <small className="text-muted d-block">Start Date</small>
                    <span className="small">{project.startDate ? new Date(project.startDate).toLocaleDateString() : '--'}</span>
                  </Col>
                  <Col xs={6}>
                    <small className="text-muted d-block">End Date</small>
                    <span className="small">{project.endDate ? new Date(project.endDate).toLocaleDateString() : '--'}</span>
                  </Col>
                </Row>
                <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                   <Form.Select 
                    size="sm" 
                    value={project.status} 
                    onChange={(e) => handleStatusChange(project._id, e.target.value)}
                    className="w-auto border-0 bg-light"
                  >
                    <option value="Planning">Planning</option>
                    <option value="In Progress">In Progress</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                  </Form.Select>
                  
                  <div>
                    <Button variant="light" size="sm" className="me-1 text-primary shadow-sm" onClick={() => handleShowModal(project)}><i className="bi bi-pencil-square"></i></Button>
                    <Button variant="light" size="sm" className="text-danger shadow-sm" onClick={() => handleDelete(project._id)}><i className="bi bi-trash"></i></Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        )) : (
          <Col>
            <div className="text-center py-5 text-muted bg-white shadow-sm rounded">
              <h5>No Active Projects</h5>
              <p>Create a project or convert a Lead into a Customer to start tracking work.</p>
            </div>
          </Col>
        )}
      </Row>

      {/* PROJECT MODAL */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{isEditing ? 'Edit Project Details' : 'Initialize New Project'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={12} className="mb-3">
                <Form.Group>
                  <Form.Label>Project Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control type="text" name="projectName" value={formData.projectName} onChange={handleInputChange} required />
                </Form.Group>
              </Col>
              
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label>Select Verified Customer <span className="text-danger">*</span></Form.Label>
                  <Form.Select name="customerId" value={formData.customerId} onChange={handleInputChange} required disabled={!!preSelectedCustomerId && !isEditing}>
                    <option value="">-- Choose Customer --</option>
                    {customers.map(c => (
                      <option key={c._id} value={c._id}>{c.name} ({c.leadId?.projectType || 'Unknown Project'})</option>
                    ))}
                  </Form.Select>
                  {!!preSelectedCustomerId && !isEditing && <Form.Text className="text-success">Auto-linked from Customer profile</Form.Text>}
                </Form.Group>
              </Col>

              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label>Assign Project Manager / Designer <span className="text-danger">*</span></Form.Label>
                  <Form.Select name="projectManager" value={formData.projectManager} onChange={handleInputChange} required>
                    <option value="">-- Choose Staff --</option>
                    {users.map(u => (
                      <option key={u._id} value={u._id}>{u.name} - {u.role}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Stage</Form.Label>
                  <Form.Select name="status" value={formData.status} onChange={handleInputChange}>
                    <option value="Planning">Planning</option>
                    <option value="In Progress">In Progress</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Kickoff Date</Form.Label>
                  <Form.Control type="date" name="startDate" value={formData.startDate} onChange={handleInputChange} />
                </Form.Group>
              </Col>

              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Target Completion</Form.Label>
                  <Form.Control type="date" name="endDate" value={formData.endDate} onChange={handleInputChange} />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>Cancel</Button>
            <Button variant="primary" type="submit">{isEditing ? 'Update Project' : 'Launch Project'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>

    </div>
  );
};

export default Projects;
