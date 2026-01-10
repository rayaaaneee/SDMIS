import { useEffect } from "react";

/**
 * Custom hook to set the document title for each page
 * @param title - The page title to set
 */
export const usePageTitle = (title: string) => {
    useEffect(() => {
        const prevTitle = document.title;
        document.title = `${title} | SDMIS`;
        
        return () => {
            document.title = prevTitle;
        };
    }, [title]);
};
