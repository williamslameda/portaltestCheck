import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Dialog } from "primereact/dialog";
import { DataTable, DataTablePageEvent } from "primereact/datatable";
import { Column } from "primereact/column";
import { useLazyGetApiV1BusinessPartnersQuery } from "@/app/redux/services/endpointsApi";
import { Toast } from "primereact/toast";
import { useScreenSize } from "../../../_hookP/useScreenSize";

interface ClienteSelectorProps {
  codigoCliente: string;
  razonSocial: string;
  onCodigoClienteChange: (codigo: string) => void;
  onRazonSocialChange: (razon: string) => void;
  hasError: boolean;
  clearCodigoClienteError: () => void;
}

export const ClienteSelector = (props: ClienteSelectorProps) => {
  const toast = useRef<Toast>(null);
  const [getClientes, { data: clientesData, isLoading, isError }] =
    useLazyGetApiV1BusinessPartnersQuery();

  const [clienteDialogVisible, setClienteDialogVisible] = useState(false);
  const [selectedCliente, setSelectedCliente] = useState<any>(null);
  const [filtroClienteNombre, setFiltroClienteNombre] = useState("");
  const [filtroClienteCodigo, setFiltroClienteCodigo] = useState("");

  const isLargeScreen = useScreenSize();

  const [lazyState, setLazyState] = useState({
    first: 0,
    rows: 10,
    page: 1,
  });

  useEffect(() => {
    if (clienteDialogVisible) {
      getClientes({
        page: lazyState.page,
        sizePage: lazyState.rows,
      });
    }
  }, [lazyState, clienteDialogVisible]);

  useEffect(() => {
    if (isError) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail:
          "Ocurrió un problema al cargar los clientes. Por favor, inténtalo más tarde.",
        life: 3000,
      });
    }
  }, [isError]);

  const clientes = useMemo(() => {
    if (!clientesData || !clientesData.data) return [];
    return clientesData.data.map((cli: any) => ({
      label: cli.cardName,
      value: cli.cardCode,
      razonSocial: cli.cardName,
    }));
  }, [clientesData]);

  const filteredClientes = clientes.filter(
    (cli) =>
      (cli.label?.toLowerCase().includes(filtroClienteCodigo.toLowerCase()) ||
        !filtroClienteCodigo) &&
      (cli.razonSocial
        ?.toLowerCase()
        .includes(filtroClienteNombre.toLowerCase()) ||
        !filtroClienteNombre)
  );

  const onPage = (event: DataTablePageEvent) => {
    setLazyState({
      first: event.first ?? 0,
      rows: event.rows ?? 10,
      page: (event.page ?? 0) + 1,
    });
  };

  const openClienteDialog = () => {
    setFiltroClienteNombre("");
    setFiltroClienteCodigo("");
    setClienteDialogVisible(true);
  };

  const handleSelectCliente = (cliente: any) => {
    props.onCodigoClienteChange(cliente.value);
    props.onRazonSocialChange(cliente.label || "");
    setClienteDialogVisible(false);
  };

  const handleClienteSelectionChange = (e: any) => {
    setSelectedCliente(e.value);
    handleSelectCliente(e.value);
  };

  return (
    <>
      <Toast ref={toast} />
      
      <div className="grid">
        {/* Código del Cliente */}
        <div className="col-12 md:col-6">
           <div className={props.hasError ? "p-error" : ""}>
            <label htmlFor="codigoCliente" className="block font-bold mb-2">
              Código del Cliente
            </label>
            <div className="p-inputgroup">
              <InputText
                id="codigoCliente"
                value={props.codigoCliente}
                readOnly
                onChange={(e) => {
                  props.onCodigoClienteChange(e.target.value);
                  if (props.hasError && props.clearCodigoClienteError) {
                    props.clearCodigoClienteError();
                  }
                }}
                className={`w-full ${
                  props.hasError
                    ? "p-invalid"
                    : ""
                }`}
              />
              <Button icon="pi pi-search" onClick={openClienteDialog} />
            </div>
          </div>
        </div>

        {/* Razón Social */}
        <div className="col-12 md:col-6">
          <label htmlFor="razonSocial" className="block font-bold mb-2">
            Razón Social Cliente
          </label>
          <InputText
            id="razonSocial"
            value={props.razonSocial}
            readOnly
            className="w-full"
          />
        </div>
      </div>

      <Dialog
        header="Seleccionar Cliente"
        visible={clienteDialogVisible}
        className="w-[95vw] md:w-[70vw] lg:w-[50vw]"
        onHide={() => setClienteDialogVisible(false)}
      >
        <div className="max-h-[50vh] md:max-h-[50vh] sm:max-h-[60vh] xs:max-h-[70vh] overflow-auto">
          <DataTable
            value={filteredClientes}
            emptyMessage="No hay clientes disponibles"
            loading={isLoading}
            scrollable
            className="text-sm [&_.p-datatable-tbody>tr>td]:py-1 [&_.p-datatable-tbody>tr>td]:px-2 [&_.p-column-header]:py-2 [&_.p-column-header]:px-2"
            filterDisplay={isLargeScreen ? "row" : "menu"}
            selectionMode="radiobutton"
            selection={selectedCliente}
            onSelectionChange={handleClienteSelectionChange}
            dataKey="value"
            responsiveLayout="scroll"
            paginator
            first={lazyState.first}
            rows={lazyState.rows}
            onPage={onPage}
            totalRecords={clientesData?.totalRecords || 0}
            lazy
            rowsPerPageOptions={[5, 10, 20, 50]}
          >
            <Column
              selectionMode="single"
              headerStyle={{ width: "3.5rem" }}
            />
            <Column
              field="label"
              header="Razón Social"
              alignHeader="left"
              align="left"
            />
            <Column
              field="value"
              header="Código"
              alignHeader="left"
              align="left"
            />
          </DataTable>
        </div>
      </Dialog>
    </>
  );
};