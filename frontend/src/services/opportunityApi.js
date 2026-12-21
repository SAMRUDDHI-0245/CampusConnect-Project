/**
 * CampusConnect Opportunity API Service
 * Interacts directly with backend /api/opportunities endpoints
 */

import { API_BASE_URL } from './api';

export async function fetchOpportunities() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/opportunities`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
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
    console.error('Fetch opportunities network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Unable to load opportunities right now. Please check your connection.',
      data: []
    };
  }
}

export async function createOpportunity(opportunityData, token) {
  try {
    const payload = {
      title: opportunityData.title.trim(),
      description: opportunityData.description.trim(),
      type: opportunityData.type,
      deadline: opportunityData.deadline ? new Date(opportunityData.deadline).toISOString() : null
    };

    const response = await fetch(`${API_BASE_URL}/api/opportunities`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    return {
      success: response.ok && data.success,
      status: response.status,
      message: data.message,
      data: data.data
    };
  } catch (error) {
    console.error('Create opportunity network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to create opportunity. Please try again.'
    };
  }
}

export async function updateOpportunity(id, opportunityData, token) {
  try {
    const payload = {
      title: opportunityData.title ? opportunityData.title.trim() : undefined,
      description: opportunityData.description ? opportunityData.description.trim() : undefined,
      type: opportunityData.type ? opportunityData.type : undefined,
      deadline: opportunityData.deadline ? new Date(opportunityData.deadline).toISOString() : null
    };

    const response = await fetch(`${API_BASE_URL}/api/opportunities/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    return {
      success: response.ok && data.success,
      status: response.status,
      message: data.message,
      data: data.data
    };
  } catch (error) {
    console.error('Update opportunity network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to update opportunity. Please try again.'
    };
  }
}

export async function deleteOpportunity(id, token) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/opportunities/${id}`, {
      method: 'DELETE',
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
    console.error('Delete opportunity network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to delete opportunity. Please try again.'
    };
  }
}
