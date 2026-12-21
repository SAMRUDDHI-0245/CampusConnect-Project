/**
 * CampusConnect Authentication API Service
 * Interacts directly with backend /api/auth endpoints
 */

import { API_BASE_URL } from './api';

export async function registerUser(userData) {
  try {
    const payload = {
      name: userData.name.trim(),
      email: userData.email.trim(),
      password: userData.password,
      branch: userData.branch ? userData.branch.trim() : null,
      year: userData.year ? parseInt(userData.year, 10) : null
    };

    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      return {
        success: false,
        status: response.status,
        message: data.message || 'Registration failed. Please try again.'
      };
    }

    return {
      success: true,
      status: response.status,
      message: data.message,
      data: data.data
    };
  } catch (error) {
    console.error('Registration network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Unable to connect to the authentication server. Please check your connection.'
    };
  }
}

export async function loginUser(credentials) {
  try {
    const payload = {
      email: credentials.email.trim(),
      password: credentials.password
    };

    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      return {
        success: false,
        status: response.status,
        message: data.message || 'Invalid email or password'
      };
    }

    return {
      success: true,
      status: response.status,
      message: data.message,
      token: data.token,
      data: data.data
    };
  } catch (error) {
    console.error('Login network error:', error);
    return {
      success: false,
      status: 500,
      message: 'Unable to connect to the authentication server. Please check your connection.'
    };
  }
}
