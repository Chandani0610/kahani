import { useEffect } from "react";
import AppRoutes from "./routes/AppRoutes";
import { initContentSync } from "./utils/contentSync";

function App() {
  useEffect(() => {
    const cleanup = initContentSync();
    return cleanup;
  }, []);

  return <AppRoutes />;
}

export default App;