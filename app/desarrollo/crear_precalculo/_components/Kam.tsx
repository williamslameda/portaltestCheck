import React, { useRef, useState } from 'react';
import { InputText } from "primereact/inputtext";



interface KamProps{
    value: string;
    onChange: (value: string) => void;
    hasError?: boolean;
    clearError?: () => void;
}
export const Kam = ({ value, onChange, hasError, clearError }:KamProps) =>{

    return(

        <>
         <div className="mb-4">
             <div className={hasError ? "p-error" : ""}>
                <label htmlFor="kam" className="block font-bold mb-2">Kam responsable</label>
                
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