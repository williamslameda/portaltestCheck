"use client";
import { Toast } from "primereact/toast";
import { ClienteSelector } from "./_components/Cliente";
import TablaPrecalculo, { RowData } from "./_components/TablaPrecalculo";
import { NombrePrecalculo } from "./_components/NombrePrecalculo";
import { FechaCreacion } from "./FechaCreacion";
import { Dosis } from "./_components/Dosis";
import { OportunidadNegocio } from "./_components/OportunidadNegocio";
import { Estado } from "./Estado";
import { Articulo } from "./_components/Articulo";
import { ObservacionSeletion } from "./_components/Observacion";
import { useRef, useState } from "react";
import { 
  CreatePrecalculoDetalleRequest, 
  CreatePrecalculoRequest, 
  usePostApiV1PrecalculosMutation 
} from "@/app/redux/services/endpointsApi";
import { Kam } from "./_components/Kam";
import { ObservacionAprobacion } from "./_components/ObservacionAprobacion";

export default function CreatePrecalculo() {
  const toast = useRef<Toast>(null);
  
  // Estados del formulario
  const [detalles, setDetalles] = useState<RowData[]>([]);
  const [codigoCliente, setCodigoCliente] = useState("");
  const [razonSocial, setRazonSocial] = useState("");
  const [nombrePrecalculo, setNombrePrecalculo] = useState("");
  const [dosis, setDosis] = useState("");
  const [kam, setKam]= useState("");
  const [observaciones, setObservaciones] = useState("");
  const [articuloFabricar, setArticuloFabricar] = useState("");
  const [observacionAprobacion, setObservacionAprobacion] = useState("");
  const [idLineaNegocio, setIdLineaNegocio] = useState<number>(0);
  const [fechaCreacion, setFechaCreacion] = useState<Date | null>(null);
  const [validationErrors, setValidationErrors] = useState({ 
    codigoCliente: false,
    nombrePrecalculo: false,
    dosis: false,
    articuloFabricar:false,  
    idLineaNegocio:false,
    kam:false,
    fechaCreacion:false,
    observaciones:false,
     observacionAprobacion:false});

  const [postPrecalculo, { isLoading }] = usePostApiV1PrecalculosMutation();

  const validateForm = (): boolean => {
    const errors = {
      codigoCliente: !codigoCliente,
      nombrePrecalculo: !nombrePrecalculo,
      dosis: !dosis,
      articuloFabricar:!articuloFabricar,
      idLineaNegocio:!idLineaNegocio,
      kam:!kam,
      fechaCreacion:!fechaCreacion,
      observaciones:!observaciones ,
      observacionAprobacion:!observacionAprobacion
    };

    setValidationErrors(errors);

    if (errors.codigoCliente || errors.nombrePrecalculo || errors.dosis || errors.articuloFabricar|| errors.idLineaNegocio || errors.observaciones ) {
      toast.current?.show({
        severity: "warn",
        summary: "Campos requeridos",
        detail: "Por favor, completa todos los campos obligatorios",
        life: 3000,
      });
      return false;
    }

    if (detalles.length === 0) {
      toast.current?.show({
        severity: "warn",
        summary: "Sin detalles",
        detail: "Debes agregar al menos un artículo en la tabla",
        life: 3000,
      });
      return false;
    }

    return true;
  };

  const onSubmit = async () => {
    if (!validateForm()) return;

    try {
      const detallesRequest: CreatePrecalculoDetalleRequest[] = detalles.map((detalle, index) => ({
        idLinea: detalle.id || index + 1,
        articuloSap: detalle.articulo,
        descripcion: detalle.descripcion || "",
        cantidad: Number(detalle.cantidad) || 0,
        costoUnitario: Number(detalle.precioUnitario) || 0,
        costoTotal: Number(detalle.costoTotal) || 0,
        esArticuloManual: detalle.esArticuloManual || false,
        ordenItem: detalle.ordenItem || index + 1,
      }));

      const requestData: CreatePrecalculoRequest = {
        nombrePrecalculo: nombrePrecalculo,
        cliente: codigoCliente,
        dosis: dosis,
        observacion: observaciones || "",
        articuloFabricar: articuloFabricar || undefined,
        idLineaNegocio: idLineaNegocio, 
        detalles: detallesRequest,
      };

      const result = await postPrecalculo({ 
        createPrecalculoRequest: requestData 
      }).unwrap();

      toast.current?.show({
        severity: "success",
        summary: "Pre-cálculo creado",
        detail: `ID generado: ${result.idPrecalculo}`,
        life: 4000,
      });

      // Limpiar formulario después del éxito
      resetForm();

    } catch (error: any) {
      console.error("Error al crear el pre-cálculo:", error);
      
      const errorMessage = error?.data?.message || 
                          error?.data?.title || 
                          "Error al crear el pre-cálculo";
      
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: errorMessage,
        life: 5000,
      });
    }
  };

  const resetForm = () => {
    setCodigoCliente("");
    setRazonSocial("");
    setNombrePrecalculo("");
    setDosis("");
    setObservaciones("");
    setArticuloFabricar("");
    setIdLineaNegocio(0);
    setDetalles([]);
    setKam("");
    setFechaCreacion(null);
    setObservacionAprobacion("");
    setValidationErrors({ 
      codigoCliente: false,
      nombrePrecalculo: false,
      dosis: false,
      articuloFabricar:false,
      idLineaNegocio:false,
      kam:false,
      fechaCreacion:false,
      observaciones:false,
      observacionAprobacion: false
    });
  };

  return (
    <div className="flex flex-column p-4 gap-4">
      <Toast ref={toast} />

      <h2 className="text-2xl font-bold mb-3 text-center">Pre-cálculo</h2>

      <div className="grid">
        {/* Fila 1 - Cliente (ocupa toda la fila porque tiene su propio grid interno) */}
        <div className="col-12">
          <ClienteSelector
            codigoCliente={codigoCliente}
            razonSocial={razonSocial}
            onCodigoClienteChange={setCodigoCliente}
            onRazonSocialChange={setRazonSocial}
            hasError={validationErrors.codigoCliente}
            clearCodigoClienteError={() =>
              setValidationErrors((prev) => ({ ...prev, codigoCliente: false }))
            }
          />
        </div>

        {/* Fila 2 */}
        <div className="col-12 md:col-4">
          <NombrePrecalculo 
            value={nombrePrecalculo}
            onChange={setNombrePrecalculo}
            hasError={validationErrors.nombrePrecalculo}
            clearError={() =>
              setValidationErrors((prev) => ({ ...prev, nombrePrecalculo: false }))
            }
          />
        </div>

        <div className="col-12 md:col-4">
          <FechaCreacion 
            value={fechaCreacion}
            onChange={setFechaCreacion}
            hasError={validationErrors.fechaCreacion}
            clearError={() =>
              setValidationErrors((prev) => ({ ...prev, fechaCreacion: false }))
            }
          />
        </div>

        <div className="col-12 md:col-4">
          <Dosis 
            value={dosis}
            onChange={setDosis}
            hasError={validationErrors.dosis}
            clearError={() =>
              setValidationErrors((prev) => ({ ...prev, dosis: false }))
            }
          />
        </div>

        {/* Fila 3 */}
        <div className="col-12 md:col-4">
          <OportunidadNegocio 
          value={idLineaNegocio}
          onChange={(value) => setIdLineaNegocio(value)} 
          hasError={validationErrors.idLineaNegocio} 
          clearError={() =>
          setValidationErrors((prev) => ({ ...prev, idLineaNegocio: false }))
        }/>
        </div>

        <div className="col-12 md:col-4">
          <Estado />
        </div>

        <div className="col-12 md:col-4">
          <Articulo 
            value={articuloFabricar}
            onChange={setArticuloFabricar}  
            hasError={validationErrors.articuloFabricar}  
            clearError={() => setValidationErrors((prev) => ({ ...prev, articuloFabricar:false}))}   
          />
        </div>

        {/* Fila 4 */}
        <div className="col-12 md:col-6">
          <Kam 
            value={kam}
            onChange={setKam}
            hasError={validationErrors.kam}
             clearError={() => setValidationErrors((prev) => ({ ...prev, kam:false}))}   
          />
        </div>

        <div className="col-12 md:col-6">
          <ObservacionAprobacion 
          value={observacionAprobacion}
          onChange={setObservacionAprobacion}
          hasError={validationErrors.observacionAprobacion}
          clearError={() => setValidationErrors((prev) => ({ ...prev, observacionAprobacion:false}))}   
          />
        </div>
      </div>

      {/* Tabla de precálculo */}
      <TablaPrecalculo rows={detalles} setRows={setDetalles} />

      {/* Observación debajo de la tabla, al lado izquierdo */}
      <div className="grid">
        <div className="col-12 md:col-6">
          <ObservacionSeletion
            Observacion={observaciones}
            onObservacionesChange={setObservaciones}
            hasError={validationErrors.observaciones}
            clearError={() => setValidationErrors((prev) => ({ ...prev, observaciones:false}))}   
          />
        </div>
      </div>

      {/* Botones de acción */}
      <div className="flex justify-content-end gap-2 mt-4">
        <button
          type="button"
          className="p-button p-component p-button-secondary"
          onClick={resetForm}
          disabled={isLoading}
        >
          Limpiar
        </button>
        <button
          type="button"
          className="p-button p-component p-button-success"
          disabled={isLoading}
          onClick={onSubmit}
        >
          {isLoading ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </div>
  );
}