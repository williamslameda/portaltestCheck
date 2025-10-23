import React, { useRef, useState } from 'react';
import { InputText } from "primereact/inputtext";

export const Estado = () =>{

    const [estado,setEstado]= useState("");

    return(

<>
    <div className="mb-4">
        <label htmlFor="estado" className="block font-bold mb-2">Estado</label>
            <div className="p-inputgroup">
                <InputText 
                id="estado"
                value= {estado}
                onChange={(e) => setEstado(e.target.value)}           
                />

            </div>
    </div>
    </>

    );
}