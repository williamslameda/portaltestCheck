import React from 'react';

interface MobileCardProps {
    item: any;
    index: number;
    isExpanded: boolean;
    onToggle: (index: number) => void;
}

const MobileCardProy: React.FC<MobileCardProps> = ({ 
    item, 
    index, 
    isExpanded, 
    onToggle 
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
                            {item.proyectName || 'Sin descripción'}
                        </span>
                        <span className="text-600 text-xs">
                            Código: {item.id}
                        </span>
                    </div>
                    <i className={`pi ${isExpanded ? 'pi-chevron-up' : 'pi-chevron-down'} text-600`}></i>
                </div>
            </div>

            {isExpanded && (
                <div className="border-top-1 border-200 p-3 bg-gray-50 text-sm">
                    <div className="mb-2"><strong>Tipo de Proyecto:</strong> {item.projectType}</div>
                    <div className="mb-2"><strong>Socio de Negocios:</strong> {item.businessPartnerName}</div>
                    <div className="mb-2"><strong>Fecha de Inicio:</strong> {item.startDate}</div>
                    <div className="mb-2"><strong>Fecha de Vencimiento:</strong> {item.dueDate}</div>
                    <div className="mb-2"><strong>Fecha de Finalización:</strong> {item.closingDate}</div>
                    <div className="mt-3 flex justify-content-end">
                        <i className="pi pi-search text-primary" style={{ fontSize: '1.2rem' }}></i>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MobileCardProy;
