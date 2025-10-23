import React from 'react';
import { InputText } from "primereact/inputtext";

interface NombrePrecalculoProps {
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  clearError?: () => void;
}

export const NombrePrecalculo = ({ value, onChange, hasError, clearError }: NombrePrecalculoProps) => {
  return (
    <>
      <div className="mb-4">
        <div className={hasError ? "p-error" : ""}>
          <label htmlFor="nombrePrecalculo" className="block font-bold mb-2">
            Nombre Pre-cálculo
          </label>
          <div className="p-inputgroup">
            <InputText 
              id="nombrePrecalculo"
              value={value}
              onChange={(e) => {
                onChange(e.target.value);
                if (hasError && clearError) {
                  clearError();
                }
              }}
              className={hasError ? "p-invalid" : ""}
            />
          </div>
        </div>
      </div>
    </>
  );
};