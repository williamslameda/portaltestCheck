import React from "react";
import { Calendar } from "primereact/calendar";

interface FechaCreacionProps {
  value: Date | null;
  onChange: (value: Date | null) => void;
  hasError?: boolean;
  clearError?: () => void;
}

export const FechaCreacion = ({
  value,
  onChange,
  hasError,
  clearError,
}: FechaCreacionProps) => {
  return (
    <div className="mb-4">
      <label htmlFor="fechaCreacion" className="block font-bold mb-2">
        Fecha Creación
      </label>
      <div className="p-inputgroup">
        <Calendar
          id="fechaCreacion"
          value={value}
          onChange={(e) => {
            onChange(e.value ?? null);
            if (hasError && clearError) {
              clearError();
            }
          }}
          showIcon
          dateFormat="dd/mm/yy"
          placeholder="Selecciona una fecha"
        />
      </div>
    </div>
  );
};
