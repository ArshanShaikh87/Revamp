import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * <Navigate> drops the query string. Legacy email links carry ?status=...&ncp=...,
 * so this keeps search + hash when redirecting old URLs to the new routes.
 */
export default function RedirectWithSearch({ to }) {
  const { search, hash } = useLocation();
  return <Navigate to={`${to}${search}${hash}`} replace />;
}
