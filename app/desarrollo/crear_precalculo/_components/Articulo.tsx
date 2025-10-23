import React, { useRef, useState } from 'react';
import { InputText } from "primereact/inputtext";


interface ArticuloProps{
    value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  clearError?: () => void;
}
export const Articulo = ({ value, onChange, hasError, clearError }:ArticuloProps) => {
    

    return( <>
        <div className="mb-4">
              <div className={hasError ? "p-error" : ""}>
             <label htmlFor="articulo" className="block font-bold mb-2">Artículo a Fabricar</label>
              <div className="p-inputgroup">
                 <InputText 
                 id="articulo"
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
        </>);
}