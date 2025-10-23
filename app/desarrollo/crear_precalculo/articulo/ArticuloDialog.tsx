import React, { useEffect, useState } from "react";
import { Dialog } from "primereact/dialog";
import { DataTable, DataTablePageEvent } from "primereact/datatable";
import { Column } from "primereact/column";
import { useDebounce } from "primereact/hooks";
import { GetItemsResponse, useLazyGetApiV1ItemsQuery } from "@/app/redux/services/endpointsApi";

interface ArticuloDialogProps {
  visible: boolean;
  onHide: () => void;
  selectedArticulo: any;
  onAdd: (item:  GetItemsResponse) => void;
}

export const ArticuloDialog = (props: ArticuloDialogProps) => {
  const [getItems, { data: options, isFetching, isLoading }] = useLazyGetApiV1ItemsQuery();

  const [lazyState, setLazyState] = useState<DataTablePageEvent>({
    first: 0,
    rows: 8,
    page: 0,
    filters: {}
  });

  const [itemCodeFilter, debouncedItemCode, setItemCodeFilter] = useDebounce("", 1000);
  const [itemNameFilter, debouncedItemName, setItemNameFilter] = useDebounce("", 1000);

  const handleSelection = (e: any) => {
    props.onAdd(e.value)
    setItemCodeFilter("")
    setItemNameFilter("")
    setLazyState(prev => ({
      ...prev,
      first: 0,
      rows: 10,
      page: 0,
      filters: {}
    }));
    
  };


  useEffect(() => {
    getItems({
      itemCode: debouncedItemCode,
      itemName: debouncedItemName,
      page: 1 
    });
    
    setLazyState(prev => ({ ...prev, first: 0, page: 0 }));
  }, [debouncedItemCode,debouncedItemName, getItems]);

  useEffect(() => {
    if (lazyState.page && lazyState.page > 0) { 
      getItems({
        itemCode: debouncedItemCode,
        itemName: debouncedItemName,
        page: lazyState.page + 1
      });

     
    }
  }, [lazyState.page,debouncedItemCode,debouncedItemName, getItems]);

  const onPage = (event: DataTablePageEvent) => {
    setLazyState(event);
  };

  const onFilter = (event: DataTablePageEvent) => {
    const itemCode = event.filters?.["itemCode"]?.value || "";
    const itemName = event.filters?.["itemName"]?.value || "";
    
    setItemCodeFilter(itemCode);
    setItemNameFilter(itemName);
  };

  return (
    <Dialog
      header="Seleccionar Artículo"
      visible={props.visible}
      onHide={props.onHide}
      style={{ width: '70vw' }}
    >
      <div className="pt-2">
        <DataTable
          value={options?.data ?? []}
          selectionMode="single"
          selection={props.selectedArticulo ? options?.data.find((opt: any) => 
            opt.itemCode === props.selectedArticulo.itemCode) : null}
          onSelectionChange={handleSelection}
          dataKey="itemCode"
          emptyMessage="No se encontraron resultados"
          scrollable
          scrollHeight="400px"
          filterDisplay="row"
          first={lazyState.first}
          rows={lazyState.rows}
          onPage={onPage}
          onFilter={onFilter}
          lazy
          paginator
          totalRecords={options?.totalRecords ?? 0}
          loading={isLoading || isFetching}
          className="text-sm [&_.p-datatable-tbody>tr>td]:py-1 [&_.p-datatable-tbody>tr>td]:px-2 [&_.p-column-header]:py-2 [&_.p-column-header]:px-2"
          size="small"
        >
          <Column
            key="itemName"
            field="itemName"
            header="Nombre"
            style={{ minWidth: '200px' }}
            filter
            filterPlaceholder="Buscar por nombre"
            showFilterMenu={false}
            body={(rowData: any) => rowData.itemName || 'Sin Descripción'}
          />
          <Column
            key="itemCode"
            field="itemCode"
            header="Código"
            style={{ minWidth: '100px' }}
            filter
            filterPlaceholder="Buscar por código"
            showFilterMenu={false}
            body={(rowData: any) => rowData.itemCode || 'Sin Codigo'}
          />
        </DataTable>
      </div>
    </Dialog>
  );
};