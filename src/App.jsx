import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from '../Layout.jsx'
import PlanTrip from '../Pages/PlanTrip'
import MyTrips from '../Pages/MyTrips'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/plan" element={<PlanTrip />} />
        <Route path="/trips" element={<MyTrips />} />
        <Route path="*" element={<Navigate to="/plan" replace />} />
      </Routes>
    </Layout>
  )
}
