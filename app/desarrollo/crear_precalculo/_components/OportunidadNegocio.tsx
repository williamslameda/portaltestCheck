import React from 'react';
import { InputText } from "primereact/inputtext";

interface OportunidadNegocioProps {
  value: number | string;
  onChange: (value: number) => void;
  hasError?: boolean;
  clearError?: () => void;
}

export const OportunidadNegocio = ({ value, onChange, hasError, clearError }: OportunidadNegocioProps) => {
  return (
    <div className="mb-4">
      <div className={hasError ? "p-error" : ""}>
        <label htmlFor="oportunidadNegocio" className="block font-bold mb-2">
          Oportunidad de Negocio
        </label>
        <div className="p-inputgroup">
          <InputText
            id="oportunidadNegocio"
            value={String(value !== undefined ? String(value) : "")} 
            onChange={(e) => {
              const numericValue = Number(e.target.value);
              onChange(isNaN(numericValue) ? 0 : numericValue); 
              if (hasError && clearError) {
                clearError();
              }
            }}
            className={hasError ? "p-invalid" : ""}
          />
        </div>
      </div>
    </div>
  );
};
