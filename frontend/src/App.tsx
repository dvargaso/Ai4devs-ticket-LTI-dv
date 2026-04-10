import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import AddCandidatePage from './pages/AddCandidatePage';
import './App.css';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/add-candidate" element={<AddCandidatePage />} />
      </Routes>
    </Layout>
  );
}

export default App;
