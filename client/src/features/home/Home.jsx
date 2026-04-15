import { Suspense, lazy } from "react";

// Components
import { ComponentLoader } from "../../components/loading/ComponentLoader";
const HeroSlider = lazy(() => import("./components/HeroSlider"));
const ProductsList = lazy(() => import("./components/product/ProductsList"));

// Context
import { useTheme } from "../../context/ThemeContext";

function Home() {
  const { theme } = useTheme();

  return (
    <div
      className="min-h-screen p-6"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Hero Slider */}
        <Suspense fallback={<ComponentLoader />}>
          <HeroSlider />
        </Suspense>

        {/* Products Section */}
        <Suspense fallback={<ComponentLoader />}>
          <ProductsList />
        </Suspense>
      </div>
    </div>
  );
}

export default Home;
