import React from 'react';
import { useStore } from '../context/StoreContext';
import { DeliveryAddressesManager } from './DeliveryAddressesManager';

export const NeighborhoodModal: React.FC = () => {
  const {
    isNeighborhoodModalOpen,
    setIsNeighborhoodModalOpen
  } = useStore();

  if (!isNeighborhoodModalOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
      onTouchMove={(e) => { if (e.target === e.currentTarget) e.preventDefault(); }}
    >
      <div 
        className="relative w-full max-w-xl bg-[#FCFBF8] rounded-xl overflow-hidden shadow-2xl border border-stone-200 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <DeliveryAddressesManager
          isModal={true}
          onClose={() => setIsNeighborhoodModalOpen(false)}
        />
      </div>
    </div>
  );
};
