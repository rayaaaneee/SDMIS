import { createContext } from "react";

export interface ModalOptions {
    onConfirm?: () => void;
    onCancel?: () => void;
    confirmText?: string;
    cancelText?: string;
    cancelable?: boolean;
}

export interface ModalContextType {
    showModal: (title: string, message: string, options?: ModalOptions) => void;
    hideModal: () => void;
}

export const ModalContext = createContext<ModalContextType | undefined>(undefined);
