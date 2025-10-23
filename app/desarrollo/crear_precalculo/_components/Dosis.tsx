import React, { useRef, useState } from 'react';
import { InputText } from "primereact/inputtext";


interface DosisProps {
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  clearError?: () => void;
}
export const Dosis = ({ value, onChange, hasError, clearError }:  DosisProps) => {

return(<>
<div className="mb-4">
    <div className={hasError ? "p-error" : ""}>
        <label htmlFor="dosis" className="block font-bold mb-2">Dosis</label>
            <div className="p-inputgroup">
                <InputText 
                id="dosis"
                value= {value}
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