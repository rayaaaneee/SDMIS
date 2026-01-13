import { type ReactNode, useEffect, useState } from "react";
import { ModalContext, type ModalOptions } from "./modal-context";

export const ModalProvider = ({ children }: { children: ReactNode }) => {
    
    const [isOpen, setIsOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [options, setOptions] = useState<ModalOptions>({});

    const showModal = (modalTitle: string, modalMessage: string, modalOptions?: ModalOptions) => {
        setTitle(modalTitle);
        setMessage(modalMessage);
        setOptions({
            onConfirm: undefined,
            onCancel: undefined,
            confirmText: "OK",
            cancelText: "Fermer",
            cancelable: true,
            ...modalOptions,
        });
        setIsOpen(true);
    };

    const hideModal = () => {
        setIsOpen(false);
        setTitle("");
        setMessage("");
        setOptions({});
    };

    const handleConfirm = () => {
        if (options.onConfirm) {
            options.onConfirm();
        }
        hideModal();
    };
    
    const handleCancel = () => {
        if (options.onCancel) {
            options.onCancel();
        }
        hideModal();
    };

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (options.cancelable !== false) {
                if (e.key === "Escape") {
                    handleCancel();
                } else if (e.key === "Enter") {
                    handleConfirm();
                }
            }
        };
        
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    return (
        <ModalContext.Provider value={{ showModal, hideModal }}>

            {children}
            
            {isOpen && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                    onClick={options.cancelable !== false ? handleCancel : undefined}
                >
                    <div 
                        className="relative bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl shadow-2xl p-6 w-[90%] max-w-md border-2 border-blue-200 animate-in fade-in zoom-in duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between mb-4 pb-4 border-b-2 border-blue-200">
                            <h2 className="text-2xl font-bold text-blue-900">
                                {title}
                            </h2>
                            {options.cancelable !== false && (
                                <button
                                    onClick={handleCancel}
                                    className="text-blue-500 hover:text-blue-700 hover:bg-blue-200 rounded-full p-2 transition-all duration-200"
                                    aria-label="Fermer"
                                >
                                    <svg
                                        className="w-6 h-6"
                                        fill="none"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>
                        {/* Body */}
                        <div className="mb-6">
                            <p className="text-blue-800 text-base leading-relaxed">
                                {message}
                            </p>
                        </div>

                        {/* Footer */}
                        <div className="flex justify-end gap-3">
                            {options.onCancel && (
                                <button
                                    onClick={handleCancel}
                                    className="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
                                >
                                    {options.cancelText || "Annuler"}
                                </button>
                            )}
                            <button
                                onClick={handleConfirm}
                                className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
                            >
                                {options.confirmText || "OK"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </ModalContext.Provider>
    );
};
