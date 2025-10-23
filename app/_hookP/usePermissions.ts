// hooks/usePermissions.ts
import { useState, useEffect } from 'react'
import { useSession } from './useSession'
import { apiClient } from '@/app/_utils/apiClient'

// Tipos
interface PermisosGenerales {
  Activo: boolean
  Aprobador: boolean
  SoloLectura: boolean
  AccesoFull: boolean
}

interface PermisosPrecalculos {
  PuedeCrear: boolean
  PuedeEliminar: boolean
  PuedeModificarAprobados: boolean
  PuedeDescargarExcel: boolean
  PuedeVerTodos: boolean
  PuedeEnviarAAprobacion: boolean
  PuedeCrearRecetaSap: boolean
}

interface PermisosRecetas {
  PuedeVisualizar: boolean
  PuedeModificar: boolean
  PuedeEliminar: boolean
}

interface PermisosPlanesCalidad {
  PuedeCrear: boolean
  PuedeModificar: boolean
  PuedeEliminar: boolean
}

interface PermisosDesarrollo {
  TieneAcceso: boolean
  CreaPrecalculos: boolean
  CreaPlanesCalidad: boolean
  CreaFichasTecnicas: boolean
  CreaNormasElaboracion: boolean
}

interface PermisosCalidad {
  TieneAcceso: boolean
  CreaOrdenesCalidad: boolean
  LiberaLotes: boolean
  RevalidaLotes: boolean
}

interface PermisosProduccion {
  TieneAcceso: boolean
  ImprimeEtiquetas: boolean
  ImprimeTarjas: boolean
  RegistraControlProductivo: boolean
}

interface Permissions {
  Perfil: string
  IdLineaNegocio: number
  LineaNegocio: string
  PermisosGenerales: PermisosGenerales
  Desarrollo: PermisosDesarrollo
  Calidad: PermisosCalidad
  Produccion: PermisosProduccion
  Precalculos: PermisosPrecalculos
  Recetas: PermisosRecetas
  PlanesCalidad: PermisosPlanesCalidad
}

export function usePermissions() {
  const { isAuthenticated, isLoading: sessionLoading } = useSession()
  const [permissions, setPermissions] = useState<Permissions | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (sessionLoading) {
      return
    }

    if (!isAuthenticated) {
      setLoading(false)
      return
    }

    loadPermissions()
  }, [isAuthenticated, sessionLoading])

  const loadPermissions = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await apiClient.get<Permissions>('/users/mis-permisos')
      setPermissions(data)
    } catch (err: any) {
      console.error('Error cargando permisos:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return {
    // Estado
    permissions,
    loading,
    error,
    
    // Información del usuario
    perfil: permissions?.Perfil,
    idLineaNegocio: permissions?.IdLineaNegocio,
    lineaNegocio: permissions?.LineaNegocio,
    
    // Permisos generales
    isApprover: permissions?.PermisosGenerales.Aprobador ?? false,
    hasFullAccess: permissions?.PermisosGenerales.AccesoFull ?? false,
    isReadOnly: permissions?.PermisosGenerales.SoloLectura ?? false,
    isActive: permissions?.PermisosGenerales.Activo ?? false,
    
    // Módulo Desarrollo
    hasAccessToDevelopment: permissions?.Desarrollo.TieneAcceso ?? false,
    canCreatePrecalculos: permissions?.Desarrollo.CreaPrecalculos ?? false,
    canCreateQualityPlans: permissions?.Desarrollo.CreaPlanesCalidad ?? false,
    canCreateTechnicalSheets: permissions?.Desarrollo.CreaFichasTecnicas ?? false,
    canCreateElaborationStandards: permissions?.Desarrollo.CreaNormasElaboracion ?? false,
    
    // Módulo Calidad
    hasAccessToQuality: permissions?.Calidad.TieneAcceso ?? false,
    canCreateQualityOrders: permissions?.Calidad.CreaOrdenesCalidad ?? false,
    canReleaseBatches: permissions?.Calidad.LiberaLotes ?? false,
    canRevalidateBatches: permissions?.Calidad.RevalidaLotes ?? false,
    
    // Módulo Producción
    hasAccessToProduction: permissions?.Produccion.TieneAcceso ?? false,
    canPrintLabels: permissions?.Produccion.ImprimeEtiquetas ?? false,
    canPrintTags: permissions?.Produccion.ImprimeTarjas ?? false,
    canRegisterProductiveControl: permissions?.Produccion.RegistraControlProductivo ?? false,
    
    // Permisos de precálculos (granulares)
    canCreatePrecalculo: permissions?.Precalculos.PuedeCrear ?? false,
    canDeletePrecalculo: permissions?.Precalculos.PuedeEliminar ?? false,
    canEditApprovedPrecalculo: permissions?.Precalculos.PuedeModificarAprobados ?? false,
    canDownloadExcel: permissions?.Precalculos.PuedeDescargarExcel ?? false,
    canViewAllPrecalculos: permissions?.Precalculos.PuedeVerTodos ?? false,
    canSendToApproval: permissions?.Precalculos.PuedeEnviarAAprobacion ?? false,
    canCreateRecipeSap: permissions?.Precalculos.PuedeCrearRecetaSap ?? false,
    
    // Permisos de recetas
    canViewRecipes: permissions?.Recetas.PuedeVisualizar ?? false,
    canEditRecipes: permissions?.Recetas.PuedeModificar ?? false,
    canDeleteRecipes: permissions?.Recetas.PuedeEliminar ?? false,
    
    // Permisos de planes de calidad
    canCreateQualityPlan: permissions?.PlanesCalidad.PuedeCrear ?? false,
    canEditQualityPlan: permissions?.PlanesCalidad.PuedeModificar ?? false,
    canDeleteQualityPlan: permissions?.PlanesCalidad.PuedeEliminar ?? false,
    
    // Método para recargar permisos manualmente
    reload: loadPermissions,
  }
}