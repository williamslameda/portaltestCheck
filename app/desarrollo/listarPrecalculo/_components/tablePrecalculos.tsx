"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Column } from "primereact/column";
import { DataTable, DataTablePageEvent } from "primereact/datatable";
import { Calendar } from "primereact/calendar";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { Menu } from "primereact/menu";
import { ProgressSpinner } from "primereact/progressspinner";
import { Message } from "primereact/message";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Toast } from "primereact/toast";

// Importar los hooks de la API
import {
  useLazyGetApiV1PrecalculosQuery,
  useGetMyPermissionsQuery
} from "../../../redux/services/endpointsApi";
import type {
  GetPrecalculosListResponse,
  GetMyPermissionsResponse
} from "../../../redux/services/endpointsApi";

// Constantes locales
const ESTADOS_PRECALCULO = [
  { label: "Pendiente", value: 1 },
  { label: "Aprobado", value: 2 },
  { label: "Rechazado", value: 3 },
];

// Utilidad para formatear errores de RTK Query
const formatRtkError = (error: unknown): string => {
  if (!error) return "Error desconocido";

  if (typeof error === 'object' && 'status' in error) {
    const rtkError = error as { status: number | string; data?: unknown };
    if (rtkError.data && typeof rtkError.data === 'object' && 'message' in rtkError.data) {
      return String(rtkError.data.message);
    }
    return `Error ${rtkError.status}`;
  }

  if (typeof error === 'object' && 'message' in error) {
    return String(error.message);
  }

  return "Error al cargar los datos";
};

// Componente para la columna de acciones
const AccionesColumn = ({
  rowData,
  permisos,
  onCrearRecetaSap,
  onDuplicar,
  onEliminar,
  onDescargarExcel,
}: {
  rowData: GetPrecalculosListResponse;
  permisos?: GetMyPermissionsResponse;
  onCrearRecetaSap: (id: number) => void;
  onDuplicar: (id: number) => void;
  onEliminar: (id: number) => void;
  onDescargarExcel: (id: number) => void;
}) => {
  const menu = useRef<Menu>(null);

  // Filtrar acciones según permisos
  const items = [];

  if (permisos?.precalculos?.puedeCrearRecetaSap && !rowData.tieneRecetaSap) {
    items.push({
      label: "Crear Receta en SAP",
      icon: "pi pi-file",
      command: () => onCrearRecetaSap(rowData.idPrecalculo || 0),
    });
  }

  items.push({
    label: "Duplicar",
    icon: "pi pi-clone",
    command: () => onDuplicar(rowData.idPrecalculo || 0),
  });

  if (permisos?.precalculos?.puedeDescargarExcel) {
    items.push({
      label: "Descargar Excel",
      icon: "pi pi-file-excel",
      command: () => onDescargarExcel(rowData.idPrecalculo || 0),
    });
  }

  if (permisos?.precalculos?.puedeEliminar) {
    items.push({
      label: "Eliminar",
      icon: "pi pi-trash",
      command: () => onEliminar(rowData.idPrecalculo || 0),
    });
  }

  return (
    <div className="flex justify-center">
      <Menu model={items} popup ref={menu} />
      <Button
        label="Acciones"
        icon="pi pi-cog"
        className="p-button-sm p-button-secondary"
        onClick={(event) => menu.current?.toggle(event)}
      />
    </div>
  );
};

interface LazyTableState {
  first: number;
  rows: number;
  page: number;
}

export default function TablaPrecalculo() {
  const router = useRouter();
  const toast = useRef<Toast>(null);

  // Estado de filtros
  const [dateFrom, setDateFrom] = useState<Date | null>(null);
  const [dateTo, setDateTo] = useState<Date | null>(null);
  const [estadoSeleccionado, setEstadoSeleccionado] = useState<number | null>(null);

  const [lazyState, setLazyState] = useState<LazyTableState>({ first: 0, rows: 10, page: 1 });
  const [totalRecords, setTotalRecords] = useState(0);

  // Hooks de la API
  const [fetchPrecalculos, { data: apiData, isLoading, isError, error }] = useLazyGetApiV1PrecalculosQuery();
  const {
    data: userPermissions,
    isLoading: isLoadingPermissions,
    isError: isErrorPermissions
  } = useGetMyPermissionsQuery();

  // Datos procesados
  const [data, setData] = useState<GetPrecalculosListResponse[]>([]);

  // Función para formatear fecha
  const formatToIso = useCallback((date: Date | null): string | undefined => {
    return date ? date.toISOString().split("T")[0] : undefined;
  }, []);

  // Función para cargar datos (memoizada)
  const loadData = useCallback(() => {
    // Verificar permisos antes de cargar datos
    if (!userPermissions?.desarrollo?.tieneAcceso && !userPermissions?.permisosGenerales?.accesoFull) {
      console.warn('Usuario sin permisos para acceder a desarrollo');
      return;
    }

    const params = {
      pageNumber: lazyState.page,
      pageSize: lazyState.rows,
      fromDate: formatToIso(dateFrom),
      toDate: formatToIso(dateTo),
      docStatus: estadoSeleccionado,
    };

    // Filtrar parámetros undefined
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([_, value]) => value !== undefined && value !== null)
    );

    fetchPrecalculos(cleanParams);
  }, [userPermissions, lazyState.page, lazyState.rows, dateFrom, dateTo, estadoSeleccionado, formatToIso, fetchPrecalculos]);

  // Cargar datos iniciales (solo después de obtener permisos) y cuando cambie la paginación
  useEffect(() => {
    if (userPermissions && !isLoadingPermissions) {
      if (userPermissions.desarrollo?.tieneAcceso || userPermissions.permisosGenerales?.accesoFull) {
        loadData();
      }
    }
  }, [userPermissions, isLoadingPermissions, loadData]);

  // Procesar datos de la API
  useEffect(() => {
    if (apiData) {
      console.log('apiData recibida:', apiData);
      console.log('¿Es array?', Array.isArray(apiData));
      console.log('Tipo:', typeof apiData);

      // Asegurar que siempre trabajamos con un array
      // La API según swagger devuelve un array directamente
      let dataArray: GetPrecalculosListResponse[] = [];

      if (Array.isArray(apiData)) {
        dataArray = apiData;
      } else if (apiData && typeof apiData === 'object') {
        // Si por alguna razón viene un objeto (error del backend o middleware)
        // intentar extraer el array de propiedades comunes
        const possibleData = (apiData as any).data || (apiData as any).items || (apiData as any).results;
        if (Array.isArray(possibleData)) {
          dataArray = possibleData;
        } else {
          console.error('La respuesta de la API no es un array ni contiene un array en propiedades comunes:', apiData);
        }
      }

      setData(dataArray);

      // Si la respuesta tiene información de paginación (totalRecords), usarla
      if (!Array.isArray(apiData) && apiData && typeof apiData === 'object' && (apiData as any).totalRecords !== undefined) {
        setTotalRecords((apiData as any).totalRecords);
      } else {
        // NOTA: La API retorna un array simple sin información de paginación
        // Si se reciben menos registros que el pageSize, asumimos que es la última página
        if (dataArray.length < lazyState.rows) {
          setTotalRecords(lazyState.first + dataArray.length);
        } else {
          // Estimación: asumimos que hay al menos una página más
          setTotalRecords(lazyState.first + dataArray.length + 1);
        }
      }
    } else {
      // Si no hay datos, asegurar que el estado sea un array vacío
      setData([]);
      setTotalRecords(0);
    }
  }, [apiData, lazyState.first, lazyState.rows]);

  const buscar = () => {
    // Resetear la paginación al filtrar
    setLazyState({ first: 0, rows: 10, page: 1 });
    // loadData se ejecutará automáticamente por el useEffect
  };

  const limpiar = () => {
    setDateFrom(null);
    setDateTo(null);
    setEstadoSeleccionado(null);
    setLazyState({ first: 0, rows: 10, page: 1 });
    // loadData se ejecutará automáticamente por el useEffect
  };

  const onPage = (event: DataTablePageEvent) => {
    const newPage = event.page !== undefined ? event.page + 1 : 1;
    setLazyState({
      first: event.first || 0,
      rows: event.rows || 10,
      page: newPage,
    });
  };

  // Handlers para las acciones
  const handleCrearRecetaSap = useCallback((id: number) => {
    toast.current?.show({
      severity: 'info',
      summary: 'Crear Receta SAP',
      detail: `Funcionalidad en desarrollo. ID: ${id}`,
      life: 3000
    });
    // TODO: Implementar llamada a endpoint de creación de receta SAP
  }, []);

  const handleDuplicar = useCallback((id: number) => {
    toast.current?.show({
      severity: 'info',
      summary: 'Duplicar Precálculo',
      detail: `Funcionalidad en desarrollo. ID: ${id}`,
      life: 3000
    });
    // TODO: Implementar lógica de duplicación
    // Ejemplo: router.push(`/desarrollo/crearPrecalculo?duplicar=${id}`);
  }, []);

  const handleEliminar = useCallback((id: number) => {
    confirmDialog({
      message: '¿Está seguro que desea eliminar este precálculo?',
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptClassName: 'p-button-danger',
      accept: () => {
        toast.current?.show({
          severity: 'info',
          summary: 'Eliminar Precálculo',
          detail: `Funcionalidad en desarrollo. ID: ${id}`,
          life: 3000
        });
        // TODO: Implementar llamada a endpoint de eliminación
        // Ejemplo:
        // deleteApiV1Precalculo({ id })
        //   .unwrap()
        //   .then(() => {
        //     toast.current?.show({ severity: 'success', summary: 'Éxito', detail: 'Precálculo eliminado' });
        //     loadData();
        //   })
        //   .catch((err) => {
        //     toast.current?.show({ severity: 'error', summary: 'Error', detail: formatRtkError(err) });
        //   });
      }
    });
  }, []);

  const handleDescargarExcel = useCallback((id: number) => {
    toast.current?.show({
      severity: 'info',
      summary: 'Descargar Excel',
      detail: `Funcionalidad en desarrollo. ID: ${id}`,
      life: 3000
    });
    // TODO: Implementar llamada a endpoint de descarga de Excel
    // Ejemplo:
    // downloadApiV1PrecalculoExcel({ id })
    //   .unwrap()
    //   .then((blob) => {
    //     // Descargar archivo
    //     const url = window.URL.createObjectURL(blob);
    //     const a = document.createElement('a');
    //     a.href = url;
    //     a.download = `precalculo-${id}.xlsx`;
    //     a.click();
    //   })
    //   .catch((err) => {
    //     toast.current?.show({ severity: 'error', summary: 'Error', detail: formatRtkError(err) });
    //   });
  }, []);

  const handleVerDetalle = useCallback((id: number) => {
    // Navegar a la pantalla de detalle del precálculo
    router.push(`/desarrollo/viewPrecalculo/${id}`);
    // TODO: Cuando el endpoint GetPrecalculoById esté implementado,
    // la pantalla de detalle usará ese endpoint para cargar los datos
  }, [router]);

  // Mostrar mensaje si no tiene permisos
  if (!isLoadingPermissions && userPermissions && !userPermissions.desarrollo?.tieneAcceso && !userPermissions.permisosGenerales?.accesoFull) {
    return (
      <div className="w-full px-2 sm:px-4 lg:px-6 py-4">
        <Message
          severity="warn"
          text="No tienes permisos para acceder a esta sección"
          className="w-full"
        />
      </div>
    );
  }

  // Mostrar spinner mientras carga permisos
  if (isLoadingPermissions) {
    return (
      <div className="flex justify-center items-center p-8">
        <ProgressSpinner style={{ width: '50px', height: '50px' }} />
        <span className="ml-3">Verificando permisos...</span>
      </div>
    );
  }

  return (
    <>
      <Toast ref={toast} />
      <ConfirmDialog />

      <div className="w-full px-2 sm:px-4 lg:px-6 py-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-3">
          {/* Filtros de fecha - disponibles para todos los perfiles */}
          <div className="flex flex-col gap-1">
            <label className="font-bold text-sm sm:text-base block">Fecha desde</label>
            <Calendar
              value={dateFrom}
              onChange={(e) => setDateFrom(e.value ?? null)}
              dateFormat="yy-mm-dd"
              showIcon
              placeholder="Selecciona fecha"
              className="w-full"
              maxDate={dateTo ?? undefined}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-bold text-sm sm:text-base block">Fecha hasta</label>
            <Calendar
              value={dateTo}
              onChange={(e) => setDateTo(e.value ?? null)}
              dateFormat="yy-mm-dd"
              showIcon
              placeholder="Selecciona fecha"
              className="w-full"
              minDate={dateFrom ?? undefined}
            />
          </div>

          {/* Filtro de Estado - solo para Administrador */}
          {userPermissions?.perfil === "Administrador" && (
            <div className="flex items-center min-w-0">
              <label className="font-bold text-sm sm:text-base mr-4 min-w-[80px]">Estado</label>
              <Dropdown
                value={estadoSeleccionado}
                options={ESTADOS_PRECALCULO}
                onChange={(e) => setEstadoSeleccionado(e.value)}
                placeholder="Seleccionar estado"
                className="w-full min-w-[200px]"
                showClear
                style={{ width: "100%", minWidth: "250px" }}
              />
            </div>
          )}

          <div className="flex flex-col gap-1 sm:justify-end">
            <Button
              label="Filtrar"
              icon={isLoading ? "pi pi-spin pi-spinner" : "pi pi-search"}
              onClick={buscar}
              disabled={isLoading}
              className="w-full h-10 sm:h-auto text-sm sm:text-base"
            />
          </div>

          <div className="flex flex-col gap-1 sm:justify-end">
            <Button
              label="Limpiar"
              icon="pi pi-eraser"
              className="p-button-secondary w-full h-10 sm:h-auto text-sm sm:text-base"
              onClick={limpiar}
            />
          </div>

          <div className="w-full bg-white rounded-lg shadow-sm border overflow-hidden col-span-4">
            {/* Mostrar errores */}
            {isError && (
              <div className="p-4">
                <Message
                  severity="error"
                  text={`Error al cargar los datos: ${formatRtkError(error)}`}
                  className="w-full"
                />
              </div>
            )}

            {/* Mostrar spinner de carga */}
            {isLoading && (
              <div className="flex justify-center items-center p-8">
                <ProgressSpinner style={{ width: '50px', height: '50px' }} />
              </div>
            )}

            <div className="overflow-x-auto">
              <DataTable
                value={data}
                paginator
                rows={lazyState.rows}
                totalRecords={totalRecords}
                lazy
                responsiveLayout="scroll"
                emptyMessage={isLoading ? "Cargando..." : "No se encontraron precálculos."}
                first={lazyState.first}
                onPage={onPage}
                loading={isLoading}
              >
                {/* Columna de Ver Detalle - Primera columna */}
                <Column
                  header="Detalle"
                  body={(rowData) => (
                    <div className="flex justify-center">
                      <Button
                        icon="pi pi-search"
                        className="p-button-rounded p-button-text p-button-info"
                        onClick={() => handleVerDetalle(rowData.idPrecalculo || 0)}
                        tooltip="Ver detalle del precálculo"
                        tooltipOptions={{ position: 'top' }}
                      />
                    </div>
                  )}
                  style={{ width: "5rem", textAlign: "center" }}
                />
                <Column field="idPrecalculo" header="Código interno de Pre-cálculo" sortable style={{ minWidth: "10rem" }} />
                <Column field="nombrePrecalculo" header="Nombre de pre-cálculo" sortable style={{ minWidth: "14rem" }} />
                <Column field="articuloFabricar" header="Código Artículo" sortable style={{ minWidth: "12rem" }} />
                <Column header="Descripción Artículo" body={(rowData) => rowData.detalles?.[0]?.descripcion ?? "-"} style={{ minWidth: "16rem" }} />
                <Column field="cliente" header="Cliente" sortable style={{ minWidth: "14rem" }} />
                <Column field="estadoAprobacion" header="Estado aprobación" sortable style={{ minWidth: "12rem" }} />
                <Column header="Código Lista de Material SAP" body={(rowData) => (rowData.tieneRecetaSap ? "Sí" : "No")} style={{ minWidth: "14rem" }} />
                <Column field="fechaCreacion" header="Fecha Creación" sortable body={(rowData) => rowData.fechaCreacion ? new Date(rowData.fechaCreacion).toLocaleDateString("es-CL") : "-"} style={{ minWidth: "12rem" }} />
                <Column
                  header="Acciones"
                  body={(rowData) => (
                    <AccionesColumn
                      rowData={rowData}
                      permisos={userPermissions}
                      onCrearRecetaSap={handleCrearRecetaSap}
                      onDuplicar={handleDuplicar}
                      onEliminar={handleEliminar}
                      onDescargarExcel={handleDescargarExcel}
                    />
                  )}
                  style={{ minWidth: "12rem", textAlign: "center" }}
                />
              </DataTable>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
