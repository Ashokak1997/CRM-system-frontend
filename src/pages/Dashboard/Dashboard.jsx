import React, { useState, useEffect } from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import { getLeads, getProjects } from '../../services/apiServices';

const Dashboard = () => {
  const [leads, setLeads] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const leadsData = await getLeads();
        const projectsData = await getProjects();
        setLeads(leadsData);
        setProjects(projectsData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalLeads = leads.length;
  const newLeads = leads.filter(lead => lead.status === 'New').length;
  const wonProjects = leads.filter(lead => lead.status === 'Won').length;

  const totalProjects = projects.length;

  if (loading) {
    return <div>Loading Dashboard...</div>;
  }

  return (
    <div className="pt-3">
      <h2>Dashboard</h2>
      <Row className="mt-4">
        <Col md={3}>
          <Card className="text-white bg-primary mb-3 shadow-sm">
            <Card.Body>
              <Card.Title>Total Leads</Card.Title>
              <Card.Text className="display-4">{totalLeads}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-white bg-success mb-3 shadow-sm">
            <Card.Body>
              <Card.Title>New Leads</Card.Title>
              <Card.Text className="display-4">{newLeads}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-white bg-info mb-3 shadow-sm">
            <Card.Body>
              <Card.Title>Won (Converted)</Card.Title>
              <Card.Text className="display-4">{wonProjects}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-white bg-warning mb-3 shadow-sm">
            <Card.Body>
              <Card.Title>Active Projects</Card.Title>
              <Card.Text className="display-4">{totalProjects}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Row className="mt-4">
        <Col md={12}>
          <Card className="shadow-sm">
              <Card.Header>Recent Leads</Card.Header>
              <Card.Body>
                {leads.slice(0, 5).map(lead => (
                   <div key={lead._id} className="d-flex justify-content-between border-bottom p-2">
                      <span>{lead.customerName} - {lead.projectType}</span>
                      <span className="badge bg-secondary">{lead.status}</span>
                   </div>
                ))}
              </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
