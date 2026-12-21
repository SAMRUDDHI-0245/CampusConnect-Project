/**
 * CampusConnect Application API Service
 * Interacts directly with backend /api/applications endpoints
 */

import { API_BASE_URL } from './api';

export async function applyToOpportunity(opportunityId, token) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/applications/${opportunityId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    return {
      success: response.ok && data.success,
      status: response.status,
      message: data.message,
      data: data.data
    };
  } catch (error) {
    console.error('Apply to opportunity network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Unable to submit application right now. Please check your connection.'
    };
  }
}

export async function fetchMyApplications(token) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/applications/my`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    return {
      success: response.ok && data.success,
      status: response.status,
      message: data.message,
      data: data.data || []
    };
  } catch (error) {
    console.error('Fetch my applications network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Unable to load your applications. Please try again.',
      data: []
    };
  }
}

export async function fetchOpportunityApplicants(opportunityId, token) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/applications/opportunity/${opportunityId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    return {
      success: response.ok && data.success,
      status: response.status,
      message: data.message,
      data: data.data || []
    };
  } catch (error) {
    console.error('Fetch opportunity applicants network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Unable to load applicants for this opportunity.',
      data: []
    };
  }
}

export async function updateApplicationStatus(applicationId, status, token) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/applications/${applicationId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });

    const data = await response.json();
    return {
      success: response.ok && data.success,
      status: response.status,
      message: data.message,
      data: data.data
    };
  } catch (error) {
    console.error('Update application status network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to update application status.'
    };
  }
}
