import React from "react";
import { Button } from "primereact/button";

interface AddArticuloButtonProps {
  openArticuloModal: () => void;
}

export const AddArticuloButton = (props: AddArticuloButtonProps) => {
  return (
    <div className="card flex justify-content-justify mb-3 mt-5">
      <div className="flex items-center">
        <Button
          label="Seleccionar Artículo"
          onClick={props.openArticuloModal}
          className="w-full md:w-64"
        />
      </div>
    </div>
  );
};