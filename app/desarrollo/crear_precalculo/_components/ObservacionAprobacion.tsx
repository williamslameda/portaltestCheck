import React, { useRef, useState } from 'react';
import { InputText } from "primereact/inputtext";

interface ObservacionAprobacionProps{
    value: string;
    onChange: (value: string) => void;
    hasError?: boolean;
    clearError?: () => void;
}

export const ObservacionAprobacion = ({ value, onChange, hasError, clearError }:ObservacionAprobacionProps) => {

    
    return(
        <>
        <div className="mb-4">
              <div className={hasError ? "p-error" : ""}>
            <label htmlFor="kam" className="block font-bold mb-2">Observacion Aprobación</label>
                <div className="p-inputgroup">
                    <InputText
                    id="kam"
                    value={value}
                   onChange={(e) => {
                        onChange(e.target.value);
                        if (hasError && clearError) {
                        clearError();
                        } }}
                        className={hasError ? "p-invalid" : ""} 
                    />
                    </div>
                </div>   
        </div>
        </>
    );
}