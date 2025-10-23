import React, { useRef, useState } from 'react';
import { InputTextarea } from 'primereact/inputtextarea';


interface ObservacionSectionProps {
    Observacion: string;
    onObservacionesChange: (observaciones: string) => void;
    hasError?: boolean;
    clearError?: () => void;
}

export const ObservacionSeletion = (props: ObservacionSectionProps) => {

    
    return(
            <>
             <div className={props.hasError ? "p-error" : ""}>
                <label htmlFor="observaciones" className="block font-bold mb-2">Observación</label>
                
                <InputTextarea
                id="observaciones"
                 maxLength={254}
                placeholder='Máximo de caracteres (254) '                
                rows={5}
                value={props.Observacion}
                onChange={(e) => {
                props.onObservacionesChange(e.target.value);
                if (props.hasError && props.clearError) {
                  props.clearError();
                }
              }}
                className={`w-full ${props.hasError ? "p-invalid" : ""}`}
                
                />
                </div>
           </>
    );
}