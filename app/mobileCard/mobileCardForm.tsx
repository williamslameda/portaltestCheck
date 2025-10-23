import React, { useState } from "react";
import { Button } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";

interface RowData {
  id: number;
  codigoArticulo: string;
  descripcion: string;
  cantidad: number;
  precioPorUnidad: number;
  porcentajeDescuento?: number;
  indicadorImpuesto?: string;
  almacen?: string;
  proyecto?: string;
  totalML: number;
  [key: string]: any;
}

interface MobileCardProps {
  rowData: RowData;
  expandedCards: Set<number>;
  toggleCardExpansion: (rowId: number) => void;
  deleteRowHandler: (rowId: number) => void;
}

export const MobileCardForm: React.FC<MobileCardProps> = ({
  rowData,
  expandedCards,
  toggleCardExpansion,
  deleteRowHandler,
}) => {
  const isExpanded = expandedCards.has(rowData.id);

  const [formData, setFormData] = useState<RowData>(rowData);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-4 overflow-hidden">
      <div
        className="p-4 cursor-pointer bg-gray-50"
        onClick={() => toggleCardExpansion(rowData.id)}
      >
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="font-semibold text-gray-900 text-sm">
              {rowData.codigoArticulo}
            </div>
            <div className="text-gray-600 text-xs mt-1 line-clamp-2">
              {rowData.descripcion}
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-sm font-medium text-blue-600">
                Cant: {formData.cantidad}
              </span>
              <span className="text-sm font-medium text-green-600">
                ${formData.totalML}
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-2 ml-4">
            <Button
              id="btnDeleterow"
              icon="pi pi-trash"
              className="p-button-text p-button-danger p-button-sm"
              onClick={(e) => {
                e.stopPropagation();
                deleteRowHandler(rowData.id);
              }}
            />
            <i
              className={`pi ${
                isExpanded ? "pi-chevron-up" : "pi-chevron-down"
              } text-gray-400 text-sm`}
            ></i>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 border-t border-gray-100 space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {/* Cantidad */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Cantidad
              </label>
              <InputNumber
                value={formData.cantidad}
                onValueChange={(e) => handleChange("cantidad", e.value)}
                className="w-full"
                inputClassName="w-full px-3 py-2 text-sm"
                min={0}
                mode="decimal"
              />
            </div>

            {/* Precio por unidad */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Precio por Unidad
              </label>
              <InputNumber
                value={formData.precioPorUnidad}
                onValueChange={(e) => handleChange("precioPorUnidad", e.value)}
                className="w-full"
                inputClassName="w-full px-3 py-2 text-sm"
                min={0}
              />
            </div>

            {/* % Descuento */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                % Descuento
              </label>
              <InputNumber
                value={formData.porcentajeDescuento || 0}
                onValueChange={(e) =>
                  handleChange("porcentajeDescuento", e.value)
                }
                className="w-full"
                inputClassName="w-full px-3 py-2 text-sm"
                min={0}
                max={100}
                mode="decimal"
                suffix="%"
              />
            </div>

            {/* Total línea */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Total Línea
              </label>
              <InputText
                value={String(formData.totalML)}
                readOnly
                className="w-full font-medium"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
