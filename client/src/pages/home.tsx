import MapView from "@/components/map";
import { usePageTitle } from "@/hooks/use-page-title";

const Home = () => {
  usePageTitle("Accueil");
  
  return (
    <MapView />
  )
}

export default Home;
