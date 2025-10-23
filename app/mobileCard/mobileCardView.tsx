import React from 'react';

interface MobileCardProps {
    item: any;
    index: number;
    isExpanded: boolean;
    onToggle: (index: number) => void;
    formatCurrency: (value: number) => string;
    calculateLineTotal: (item: any) => number;
}

const MobileCardView: React.FC<MobileCardProps> = ({ 
    item, 
    index, 
    isExpanded, 
    onToggle, 
    formatCurrency, 
    calculateLineTotal 
}) => {
    return (
        <div className="border-1 border-200 border-round mb-3 overflow-hidden">
            <div
                className="p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => onToggle(index)}
            >
                <div className="flex justify-content-between align-items-center">
                    <div className="flex flex-column">
                        <span className="font-bold text-900 text-sm mb-1">
                            {item.description || 'Sin descripción'}
                        </span>
                        <span className="text-600 text-sm">
                            {item.itemCode}
                        </span>
                    </div>
                    <div className="flex align-items-center gap-2">
                        <span className="font-bold text-primary text-lg">
                            {formatCurrency(item.lineTotal ?? calculateLineTotal(item))}
                        </span>
                        <i className={`pi ${isExpanded ? 'pi-chevron-up' : 'pi-chevron-down'} text-600`}></i>
                    </div>
                </div>
            </div>

            {isExpanded && (
                <div className="border-top-1 border-200">
                    <div className="p-3 bg-gray-50">
                        <div className="grid">
                            <div className="col-12">
                                <label className="font-semibold text-900 text-sm block mb-1">Cantidad</label>
                                <p className="text-700 m-0">{item.quantity || 0}</p>
                            </div>
                            <div className="col-12">
                                <label className="font-semibold text-900 block mb-1">Precio Unitario</label>
                                <p className="text-700 m-0">{formatCurrency(item.price || 0)}</p>
                            </div>
                        </div>

                        <div className="grid mt-3">
                            <div className="col-12">
                                <label className="font-semibold text-900 text-sm block mb-1">Indicador de Impuesto</label>
                                <p className="text-700 m-0">{item.taxCode || 'N/A'}</p>
                            </div>
                            <div className="col-12">
                                <label className="font-semibold text-900 text-sm block mb-1">Almacén</label>
                                <p className="text-700 m-0">{item.warehouse || 'N/A'}</p>
                            </div>
                        </div>

                        {item.project && (
                            <div className="mt-3">
                                <label className="font-semibold text-900 text-sm block mb-1">Proyecto</label>
                                <p className="text-700 m-0">{item.project}</p>
                            </div>
                        )}

                        <div className="mt-3 pt-3 border-top-1 border-200">
                            <div className="flex justify-content-between align-items-center">
                                <span className="font-semibold text-900 text-sm">Total Línea:</span>
                                <span className="font-bold text-primary text-lg">
                                    {formatCurrency(item.lineTotal ?? calculateLineTotal(item))}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MobileCardView;