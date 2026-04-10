import React from 'react';
import { Link } from 'react-router-dom';

function HomePage() {
  return (
    <div className="home-page">
      <h2>Recruiter Dashboard</h2>
      <p>Welcome to LTI. Manage your candidates and hiring processes.</p>
      <Link to="/add-candidate" className="btn btn-primary">
        Add Candidate
      </Link>
    </div>
  );
}

export default HomePage;
