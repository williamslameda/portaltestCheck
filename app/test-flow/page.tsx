
'use client'

import { useState } from 'react'
import { apiClient } from '@/app/_utils/apiClient'

export default function TestFlowPage() {
  const [step, setStep] = useState(1)
  const [results, setResults] = useState<any>({})

  const testStep1 = async () => {
    try {
      const response = await fetch('https://localhost:5001/api/v1/users/mis-permisos', {
        headers: {
          'Authorization': 'Bearer test',
          'Content-Type': 'application/json'
        }
      })
      
      const text = await response.text()
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${text}`)
      }
      
      const data = JSON.parse(text)
      setResults((prev: any) => ({ ...prev, step1: { success: true, data } }))
      setStep(2)
    } catch (error: any) {
      setResults((prev: any) => ({ 
        ...prev, 
        step1: { success: false, error: error.message } 
      }))
    }
  }

  const testStep2 = async () => {
    try {
      const response = await fetch('/api/portalAlfa/api/v1/users/mis-permisos', {
        headers: {
          'Authorization': 'Bearer test',
          'Content-Type': 'application/json'
        }
      })
      
      const text = await response.text()
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${text}`)
      }
      
      const data = JSON.parse(text)
      setResults((prev: any) => ({ ...prev, step2: { success: true, data } }))
      setStep(3)
    } catch (error: any) {
      setResults((prev: any) => ({ 
        ...prev, 
        step2: { success: false, error: error.message } 
      }))
    }
  }

  const testStep3 = async () => {
    try {
      const data = await apiClient.get('/users/mis-permisos')
      setResults((prev: any) => ({ ...prev, step3: { success: true, data } }))
      setStep(4)
    } catch (error: any) {
      setResults((prev: any) => ({ 
        ...prev, 
        step3: { success: false, error: error.message } 
      }))
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">Test de Integración - Portal Alfa</h1>
      
      <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800 font-mono">
          <strong>Backend:</strong> https://localhost:5001/api/v1
        </p>
        <p className="text-sm text-blue-800 font-mono">
          <strong>Middleware:</strong> /api/portalAlfa/api/v1
        </p>
      </div>

      {/* Step 1 */}
      <div className={`mb-6 p-6 rounded-lg border-2 ${step >= 1 ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50'}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">Paso 1: Conexión directa al backend</h2>
            <p className="text-sm text-gray-600 font-mono">GET https://localhost:5001/api/v1/users/mis-permisos</p>
          </div>
          {results.step1 && (
            <span className={`text-2xl ${results.step1.success ? 'text-green-500' : 'text-red-500'}`}>
              {results.step1.success ? '✅' : '❌'}
            </span>
          )}
        </div>
        
        {step === 1 && (
          <button
            onClick={testStep1}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Ejecutar Prueba
          </button>
        )}
        
        {results.step1 && (
          <div className="mt-4 p-3 bg-white rounded text-sm">
            {results.step1.success ? (
              <div>
                <p className="text-green-600 font-semibold mb-2">✅ Conexión exitosa</p>
                <div className="space-y-2 mt-3">
                  <div className="grid grid-cols-2 gap-2">
                    <span className="text-gray-600">Perfil:</span>
                    <span className="font-bold text-purple-600">
                      {results.step1.data?.perfil || results.step1.data?.Perfil || 'N/A'}
                    </span>
                    <span className="text-gray-600">Línea de Negocio:</span>
                    <span className="font-semibold">
                      {results.step1.data?.lineaNegocio || results.step1.data?.idLineaNegocio || 'N/A'}
                    </span>
                    <span className="text-gray-600">Aprobador:</span>
                    <span>
                      {results.step1.data?.permisosGenerales?.aprobador ? '✅' : '❌'}
                    </span>
                    <span className="text-gray-600">Acceso Full:</span>
                    <span>
                      {results.step1.data?.permisosGenerales?.accesoFull ? '✅' : '❌'}
                    </span>
                  </div>
                  <details className="mt-3">
                    <summary className="cursor-pointer text-blue-600 text-xs hover:text-blue-800">
                      Ver respuesta completa →
                    </summary>
                    <pre className="mt-2 text-xs bg-gray-50 p-2 rounded overflow-auto max-h-64 border">
                      {JSON.stringify(results.step1.data, null, 2)}
                    </pre>
                  </details>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-red-600 font-semibold">❌ Error</p>
                <p className="text-red-700 text-xs mt-1">{results.step1.error}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Step 2 */}
      <div className={`mb-6 p-6 rounded-lg border-2 ${step >= 2 ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50'}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">Paso 2: A través del middleware</h2>
            <p className="text-sm text-gray-600 font-mono">GET /api/portalAlfa/api/v1/users/mis-permisos</p>
          </div>
          {results.step2 && (
            <span className={`text-2xl ${results.step2.success ? 'text-green-500' : 'text-red-500'}`}>
              {results.step2.success ? '✅' : '❌'}
            </span>
          )}
        </div>
        
        {step === 2 && (
          <button
            onClick={testStep2}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Ejecutar Prueba
          </button>
        )}
        
        {results.step2 && (
          <div className="mt-4 p-3 bg-white rounded text-sm">
            {results.step2.success ? (
              <div>
                <p className="text-green-600 font-semibold">✅ Middleware funciona correctamente</p>
                <p className="text-gray-600 mt-1">
                  Perfil: <strong>{results.step2.data?.perfil || 'N/A'}</strong>
                </p>
              </div>
            ) : (
              <p className="text-red-600">❌ Error: {results.step2.error}</p>
            )}
          </div>
        )}
      </div>

      {/* Step 3 */}
      <div className={`mb-6 p-6 rounded-lg border-2 ${step >= 3 ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50'}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">Paso 3: ApiClient</h2>
            <p className="text-sm text-gray-600 font-mono">apiClient.get('/users/mis-permisos')</p>
          </div>
          {results.step3 && (
            <span className={`text-2xl ${results.step3.success ? 'text-green-500' : 'text-red-500'}`}>
              {results.step3.success ? '✅' : '❌'}
            </span>
          )}
        </div>
        
        {step === 3 && (
          <button
            onClick={testStep3}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Ejecutar Prueba
          </button>
        )}
        
        {results.step3 && (
          <div className="mt-4 p-3 bg-white rounded text-sm">
            {results.step3.success ? (
              <div>
                <p className="text-green-600 font-semibold">✅ ApiClient funciona correctamente</p>
                <p className="text-gray-600 mt-1">
                  Perfil: <strong>{results.step3.data?.perfil || 'N/A'}</strong>
                </p>
                <details className="mt-3">
                  <summary className="cursor-pointer text-blue-600 hover:text-blue-800 font-medium">
                    Ver permisos completos →
                  </summary>
                  <pre className="mt-2 text-xs bg-gray-50 p-3 rounded overflow-auto max-h-96 border">
                    {JSON.stringify(results.step3.data, null, 2)}
                  </pre>
                </details>
              </div>
            ) : (
              <p className="text-red-600">❌ Error: {results.step3.error}</p>
            )}
          </div>
        )}
      </div>

      {/* Success */}
      {step === 4 && (
        <div className="p-6 bg-green-50 border-2 border-green-500 rounded-lg">
          <h2 className="text-2xl font-bold text-green-800 mb-2">✅ Todas las pruebas pasaron exitosamente</h2>
          <div className="space-y-2 text-sm text-green-700">
            <p>✅ Backend responde correctamente</p>
            <p>✅ Middleware funciona correctamente</p>
            <p>✅ ApiClient configurado y funcionando</p>
          </div>
        </div>
      )}
    </div>
  )
}