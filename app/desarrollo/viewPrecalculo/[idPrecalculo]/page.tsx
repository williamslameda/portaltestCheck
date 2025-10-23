"use client";

import { useParams, useRouter } from "next/navigation";
import { useRef, useEffect } from "react";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { ProgressSpinner } from "primereact/progressspinner";
import { Message } from "primereact/message";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";
import { InputTextarea } from "primereact/inputtextarea";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";

import { useLazyGetApiV1PrecalculosByIdQuery } from "@/app/redux/services/endpointsApi";

export default function ViewPrecalculo() {
  const params = useParams();
  const router = useRouter();
  const toast = useRef<Toast>(null);

  const idPrecalculo = params.idPrecalculo as string;

  // Obtener el precálculo desde la API
  const [getPrecalculo, { data: precalculo, isLoading, isError }] = useLazyGetApiV1PrecalculosByIdQuery();

  useEffect(() => {
    if (idPrecalculo) {
      getPrecalculo({ id: parseInt(idPrecalculo) });
    }
  }, [idPrecalculo, getPrecalculo]);

  const handleVolver = () => {
    router.push("/desarrollo/listarPrecalculo");
  };

  // Mostrar spinner mientras carga
  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <ProgressSpinner style={{ width: '50px', height: '50px' }} />
        <span className="ml-3">Cargando precálculo...</span>
      </div>
    );
  }

  // Mostrar error si falla la carga
  if (isError) {
    return (
      <div className="w-full px-2 sm:px-4 lg:px-6 py-4">
        <Message
          severity="error"
          text="Error al cargar el precálculo"
          className="w-full mb-4"
        />
        <Button
          label="Volver al listado"
          icon="pi pi-arrow-left"
          onClick={handleVolver}
          className="p-button-secondary"
        />
      </div>
    );
  }

  // Calcular total de costos
  const totalCosto = precalculo?.detalles?.reduce((acc, det) => acc + (det.costoTotal || 0), 0) || 0;

  // Mapear estadoAprobacion (número) a texto
  const getEstadoTexto = (estadoAprobacion?: number) => {
    switch (estadoAprobacion) {
      case 1: return "Pendiente";
      case 2: return "Aprobado";
      case 3: return "Rechazado";
      default: return "Desconocido";
    }
  };

  return (
    <div className="flex flex-column p-4 gap-4">
      <Toast ref={toast} />

      {/* Botón de volver en la parte superior izquierda */}
      <Button
        label="Volver"
        icon="pi pi-arrow-left"
        onClick={handleVolver}
        className="p-button-text p-button-plain"
        style={{ width: 'fit-content' }}
      />

      {/* Título */}
      <h2 className="text-2xl font-bold">Detalle de Precálculo #{idPrecalculo}</h2>

      <div className="grid">
        {/* Fila 1 - Cliente (misma estructura que crear_precalculo) */}
        <div className="col-12 md:col-6">
          <label htmlFor="codigoCliente" className="block font-bold mb-2">
            Cliente
          </label>
          <InputText
            id="codigoCliente"
            value={precalculo?.cliente || ""}
            readOnly
            disabled
            className="w-full"
          />
        </div>

        <div className="col-12 md:col-6">
          <label htmlFor="razonSocial" className="block font-bold mb-2">
            Razón Social Cliente
          </label>
          <InputText
            id="razonSocial"
            value={precalculo?.cliente || ""}
            readOnly
            disabled
            className="w-full"
          />
        </div>

        {/* Fila 2 (misma estructura que crear_precalculo) */}
        <div className="col-12 md:col-4">
          <label htmlFor="nombrePrecalculo" className="block font-bold mb-2">
            Nombre Precálculo
          </label>
          <InputText
            id="nombrePrecalculo"
            value={precalculo?.nombrePrecalculo || ""}
            readOnly
            disabled
            className="w-full"
          />
        </div>

        <div className="col-12 md:col-4">
          <label htmlFor="fechaCreacion" className="block font-bold mb-2">
            Fecha de Creación
          </label>
          <Calendar
            id="fechaCreacion"
            value={precalculo?.fechaCreacion ? new Date(precalculo.fechaCreacion) : null}
            readOnlyInput
            disabled
            dateFormat="dd/mm/yy"
            showIcon
            className="w-full"
          />
        </div>

        <div className="col-12 md:col-4">
          <label htmlFor="dosis" className="block font-bold mb-2">
            Dosis
          </label>
          <InputText
            id="dosis"
            value={precalculo?.dosis || ""}
            readOnly
            disabled
            className="w-full"
          />
        </div>

        {/* Fila 3 (misma estructura que crear_precalculo) */}
        <div className="col-12 md:col-4">
          <label htmlFor="idLineaNegocio" className="block font-bold mb-2">
            Oportunidad de Negocio
          </label>
          <InputText
            id="idLineaNegocio"
            value={precalculo?.idLineaNegocio?.toString() || ""}
            readOnly
            disabled
            className="w-full"
          />
        </div>

        <div className="col-12 md:col-4">
          <label htmlFor="estado" className="block font-bold mb-2">
            Estado
          </label>
          <InputText
            id="estado"
            value={getEstadoTexto(precalculo?.estadoAprobacion)}
            readOnly
            disabled
            className="w-full"
          />
        </div>

        <div className="col-12 md:col-4">
          <label htmlFor="articuloFabricar" className="block font-bold mb-2">
            Artículo a Fabricar
          </label>
          <InputText
            id="articuloFabricar"
            value={precalculo?.articuloFabricar || ""}
            readOnly
            disabled
            className="w-full"
          />
        </div>

        {/* Fila 4 (misma estructura que crear_precalculo) */}
        <div className="col-12 md:col-6">
          <label htmlFor="usuarioCreacion" className="block font-bold mb-2">
            Usuario Creación
          </label>
          <InputText
            id="usuarioCreacion"
            value={precalculo?.usuarioCreacion?.toString() || ""}
            readOnly
            disabled
            className="w-full"
          />
        </div>

        <div className="col-12 md:col-6">
          <label htmlFor="observacionAprobacion" className="block font-bold mb-2">
            Observación de Aprobación
          </label>
          <InputText
            id="observacionAprobacion"
            value={precalculo?.observacionAprobacion || ""}
            readOnly
            disabled
            className="w-full"
          />
        </div>
      </div>

      {/* Tabla de detalles del precálculo (mismo estilo que TablaPrecalculo pero en modo lectura) */}
      <div className="card">
        <h3 className="text-xl font-bold mb-3">Detalles del Precálculo</h3>
        <div className="overflow-x-auto">
          <DataTable
            value={precalculo?.detalles || []}
            emptyMessage="No hay detalles disponibles"
            className="text-sm"
          >
            <Column
              field="idLinea"
              header="Línea"
              style={{ minWidth: "5rem" }}
            />
            <Column
              field="articuloSap"
              header="Artículo SAP"
              style={{ minWidth: "12rem" }}
            />
            <Column
              field="descripcion"
              header="Descripción"
              style={{ minWidth: "16rem" }}
            />
            <Column
              field="cantidad"
              header="Cantidad"
              style={{ minWidth: "10rem" }}
              body={(rowData) => rowData.cantidad?.toFixed(2) || "0.00"}
            />
            <Column
              field="costoUnitario"
              header="Precio Unitario"
              style={{ minWidth: "12rem" }}
              body={(rowData) => `$${rowData.costoUnitario?.toFixed(2) || "0.00"}`}
            />
            <Column
              field="costoTotal"
              header="Costo Total"
              style={{ minWidth: "12rem" }}
              body={(rowData) => `$${rowData.costoTotal?.toFixed(2) || "0.00"}`}
            />
          </DataTable>
        </div>

        {/* Total (igual que en TablaPrecalculo) */}
        <div className="flex justify-end mt-3 p-3 bg-gray-100 border-round">
          <div className="text-xl font-bold">
            Total: ${totalCosto.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Observación debajo de la tabla (misma estructura que crear_precalculo) */}
      <div className="grid">
        <div className="col-12 md:col-6">
          <label htmlFor="observacion" className="block font-bold mb-2">
            Observación
          </label>
          <InputTextarea
            id="observacion"
            value={precalculo?.observacion || ""}
            readOnly
            disabled
            rows={5}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
