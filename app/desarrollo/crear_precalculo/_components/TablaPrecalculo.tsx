import React, { useEffect, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { AddArticuloButton } from "../articulo/AddArticuloButton";
import { GetItemsResponse } from "@/app/redux/services/endpointsApi";
import { ArticuloDialog } from "../articulo/ArticuloDialog";

export interface RowData {
  codigo: string;
  id: number;
  articulo: string;
  descripcion: string;
  proceso: number;
  unidadMedida: string;
  cantidad: number;
  precioUnitario: number;
  costoTotal: number;
  ordenItem: number | null;
  esArticuloManual: boolean | null;
}

interface TablaPrecalculoProps {
  rows: RowData[];
  setRows: React.Dispatch<React.SetStateAction<RowData[]>>;
  resetRows?: boolean;
  setResetRows?: (value: boolean) => void;
}

export default function TablaPrecalculo({
  rows,
  setRows,
  resetRows,
  setResetRows,
}: TablaPrecalculoProps) {
  const [selectedArticulo, setSelectedArticulo] = useState<GetItemsResponse | null>(null);
  const [modals, setModals] = useState({
    showArticuloModal: false,
  });

  // 🔹 Función para actualizar una fila específica
  const updateRow = (id: number, field: keyof RowData, value: any) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id === id) {
          const updatedRow = { ...row, [field]: value };
          
          // Recalcular costo total si cambia cantidad o precio unitario
          if (field === "cantidad" || field === "precioUnitario") {
            updatedRow.costoTotal = updatedRow.cantidad * updatedRow.precioUnitario;
          }
          
          return updatedRow;
        }
        return row;
      })
    );
  };

  // 🔹 Eliminar fila
  const eliminarFila = (id: number) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  // 🔹 Editar fila (por ahora solo log)
  const editarFila = (row: RowData) => {
    console.log("Editar fila:", row);
  };

  // 🔹 Abrir modal de artículos
  const openArticuloModal = () => {
    setModals((prev) => ({ ...prev, showArticuloModal: true }));
    setSelectedArticulo(null);
  };

  // 🔹 Cerrar modal genérico
  const closeModal = (modalName: keyof typeof modals) => {
    setModals((prev) => ({ ...prev, [modalName]: false }));
  };

  // 🔹 Agregar nueva fila a la tabla
  const addNewRow = (item: GetItemsResponse) => {
    const newRow: RowData = {
      codigo: "codigo",
      id: rows.length + 1,
      articulo: item.itemCode ?? "N/A",
      descripcion: item.itemName ?? "Sin descripción",
      proceso: 1,
      unidadMedida: "Unidad",
      cantidad: 1,
      precioUnitario: 0,
      costoTotal: 0,
      ordenItem: null,
      esArticuloManual: false,
    };
    setRows((prev) => [...prev, newRow]);
    closeModal("showArticuloModal");
  };

  // 🔹 Reset de filas cuando resetRows cambia
  useEffect(() => {
    if (resetRows) {
      setRows([]);
      setSelectedArticulo(null);
      if (setResetRows) {
        setResetRows(false);
      }
    }
  }, [resetRows, setResetRows, setRows]);

  // 🔹 Cálculo del total
  const total = rows.reduce((sum, row) => sum + (row.costoTotal || 0), 0);

  // 🔹 Editor de Proceso (InputNumber)
  const procesoEditor = (options: any) => {
    return (
      <InputNumber
        value={options.value}
        onValueChange={(e) => updateRow(options.rowData.id, "proceso", e.value ?? 1)}
        min={1}
        showButtons
        className="w-full"
      />
    );
  };

  // 🔹 Editor de Unidad de Medida (InputText)
  const unidadMedidaEditor = (options: any) => {
    return (
      <InputText
        value={options.value}
        onChange={(e) => updateRow(options.rowData.id, "unidadMedida", e.target.value)}
        className="w-full"
      />
    );
  };

  // 🔹 Editor de Cantidad (InputNumber)
  const cantidadEditor = (options: any) => {
    return (
      <InputNumber
        value={options.value}
        onValueChange={(e) => updateRow(options.rowData.id, "cantidad", e.value ?? 0)}
        min={0}
        minFractionDigits={2}
        maxFractionDigits={2}
        showButtons
        className="w-full"
      />
    );
  };

  // 🔹 Editor de Precio Unitario (InputNumber)
  const precioUnitarioEditor = (options: any) => {
    return (
      <InputNumber
        value={options.value}
        onValueChange={(e) => updateRow(options.rowData.id, "precioUnitario", e.value ?? 0)}
        mode="currency"
        currency="USD"
        locale="en-US"
        min={0}
        className="w-full"
      />
    );
  };

  // 🔹 Editor de Costo Total (InputNumber) - Opcional: puede ser solo lectura
  const costoTotalEditor = (options: any) => {
    return (
      <InputNumber
        value={options.value}
        onValueChange={(e) => updateRow(options.rowData.id, "costoTotal", e.value ?? 0)}
        mode="currency"
        currency="USD"
        locale="en-US"
        min={0}
        className="w-full"
      />
    );
  };

  // 🔹 Template de acciones
  const accionesTemplate = (rowData: RowData) => (
    <div className="flex gap-2 justify-content-center">
      <Button
        icon="pi pi-pencil"
        rounded
        outlined
        onClick={() => editarFila(rowData)}
        size="small"
      />
      <Button
        icon="pi pi-times"
        rounded
        outlined
        severity="danger"
        onClick={() => eliminarFila(rowData.id)}
        size="small"
      />
    </div>
  );

  return (
    <div className="mt-4">
      {/* Botón de agregar artículo */}
      <div className="mb-3">
        <AddArticuloButton openArticuloModal={openArticuloModal} />
      </div>

      {/* Tabla principal */}
      <DataTable
        value={rows}
        showGridlines
        className="border-2 border-gray-400 w-full"
        editMode="cell"
        scrollable
        scrollHeight="400px"
        emptyMessage="No hay artículos agregados"
      >
        <Column 
          field="articulo" 
          header="Artículo" 
          style={{ minWidth: "150px" }}
        />
        
        <Column 
          field="descripcion" 
          header="Descripción" 
          style={{ minWidth: "200px" }}
        />
        
        <Column
          field="proceso"
          header="Proceso"
          editor={procesoEditor}
          style={{ minWidth: "120px" }}
        />
        
        <Column
          field="unidadMedida"
          header="Unidad de Medida"
          editor={unidadMedidaEditor}
          style={{ minWidth: "150px" }}
        />
        
        <Column
          field="cantidad"
          header="Cantidad"
          editor={cantidadEditor}
          body={(rowData) => rowData.cantidad.toFixed(2)}
          style={{ minWidth: "120px" }}
        />
        
        <Column
          field="precioUnitario"
          header="Precio Unitario"
          editor={precioUnitarioEditor}
          body={(rowData) => `$${rowData.precioUnitario.toLocaleString()}`}
          style={{ minWidth: "150px" }}
        />
        
        <Column
          field="costoTotal"
          header="Costo Total"
          editor={costoTotalEditor}
          body={(rowData) => `$${rowData.costoTotal.toLocaleString()}`}
          style={{ minWidth: "150px" }}
        />
        
        <Column
          header="Acciones"
          body={accionesTemplate}
          style={{ textAlign: "center", width: "120px" }}
        />
      </DataTable>

      {/* Modal de artículos */}
      <ArticuloDialog
        visible={modals.showArticuloModal}
        onHide={() => closeModal("showArticuloModal")}
        selectedArticulo={selectedArticulo}
        onAdd={addNewRow}
      />

      {/* Total */}
      <div className="flex justify-content-end font-bold text-xl mt-3 mr-2">
        <span className="mr-3">Total:</span> ${total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
    </div>
  );
}