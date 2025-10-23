import { getSession } from 'next-auth/react'

class ApiClient {
  private baseURL: string;

  constructor() {
    this.baseURL = '/api/portalAlfa/api/v1';
  }

  private async getHeaders() {
    const session = await getSession()
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    }

    if (session?.accessToken) {
      headers['Authorization'] = `Bearer ${session.accessToken}`
    } else if (session?.idToken) {
      headers['Authorization'] = `Bearer ${session.idToken}`
    } else {
      if (process.env.NODE_ENV === 'development') {
        headers['Authorization'] = 'Bearer dev-token'
      }
    }

    return headers
  }

  async get<T = any>(endpoint: string): Promise<T> {
    try {
      const headers = await this.getHeaders();
      const fullUrl = `${this.baseURL}${endpoint}`;

      console.log('🔵 ApiClient GET:', fullUrl) // Debug

      const response = await fetch(fullUrl, {
        method: 'GET',
        headers,
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError(error, endpoint);
    }
  }

  async post<T = any>(endpoint: string, data: any): Promise<T> {
    try {
      const headers = await this.getHeaders();
      const fullUrl = `${this.baseURL}${endpoint}`;

      const response = await fetch(fullUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError(error, endpoint);
    }
  }

  async put<T = any>(endpoint: string, data: any): Promise<T> {
    try {
      const headers = await this.getHeaders();
      const fullUrl = `${this.baseURL}${endpoint}`;

      const response = await fetch(fullUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data),
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError(error, endpoint);
    }
  }

  async delete<T = any>(endpoint: string): Promise<T> {
    try {
      const headers = await this.getHeaders();
      const fullUrl = `${this.baseURL}${endpoint}`;

      const response = await fetch(fullUrl, {
        method: 'DELETE',
        headers,
      });

      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError(error, endpoint);
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    console.log('📡 Response status:', response.status) // Debug
    console.log('📡 Content-Type:', response.headers.get('content-type')) // Debug

    if (!response.ok) {
      const errorText = await response.text();
      console.error(' Error response:', errorText) // Debug
      
      if (response.status === 401) {
        throw new Error('Authentication failed - invalid or expired token');
      } else if (response.status === 403) {
        throw new Error('Access forbidden - insufficient permissions');
      } else if (response.status === 404) {
        throw new Error(`Endpoint not found`);
      } else if (response.status >= 500) {
        throw new Error(`Server error (${response.status}): ${response.statusText}`);
      }
      
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type');
    const contentLength = response.headers.get('content-length');
    
    // Si no hay contenido
    if (response.status === 204 || contentLength === '0') {
      return {} as T;
    }
    
    // Si no es JSON
    if (!contentType?.includes('application/json')) {
      const text = await response.text();
      console.warn(' Response is not JSON:', text);
      throw new Error('Response is not JSON');
    }

    // Parsear JSON de forma segura
    try {
      const text = await response.text();
      console.log('📄 Response text:', text.substring(0, 200)) // Debug (primeros 200 caracteres)
      
      if (!text || text.trim() === '') {
        console.warn(' Empty response body');
        return {} as T;
      }
      
      const data = JSON.parse(text) as T;
      console.log('Parsed data:', data) // Debug
      return data;
    } catch (error) {
      console.error('Failed to parse JSON:', error);
      throw new Error('Invalid JSON response from server');
    }
  }

  private handleError(error: any, endpoint: string): never {
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      console.error('Network error details:', {
        message: error.message,
        baseURL: this.baseURL,
        endpoint: endpoint,
        troubleshooting: [
          '1. Check if Next.js server is running',
          '2. Verify middleware configuration',
          '3. Check API backend server status',
          '4. Verify environment variables in middleware'
        ]
      });
      
      throw new Error(`Network error: Cannot connect to API through middleware at ${this.baseURL}. Please check server status and middleware configuration.`);
    }
    
    throw error;
  }

  async healthCheck(): Promise<{ success: boolean; message: string }> {
    try {
      const healthUrl = '/api/portalAlfa/health';
      
      const response = await fetch(healthUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });
      
      if (response.ok) {
        return { 
          success: true, 
          message: 'API is reachable through middleware'
        };
      } else {
        return { 
          success: false, 
          message: `Health check failed: ${response.status} ${response.statusText}`
        };
      }
      
    } catch (error) {
      return { 
        success: false, 
        message: `Health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
}

export const apiClient = new ApiClient();

export async function checkUserAuthorization() {
  try {
    return await apiClient.get('/users/check-authorization');
  } catch (error) {
    console.error('Error checking authorization:', error);
    throw error;
  }
}

export async function testApiConnection() {
  try {
    const healthCheck = await apiClient.healthCheck();
    
    if (healthCheck.success) {
      return { 
        success: true, 
        message: healthCheck.message
      };
    } else {
      return { 
        success: false, 
        message: healthCheck.message
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: `Connection test failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      error 
    };
  }
}