import { usePageTitle } from "@/hooks/use-page-title";

const NotFound = () => {
    usePageTitle("Page Non Trouvée");
    return (
        <div>
            Page Non Trouvée
        </div>
    )
}

export default NotFound;
