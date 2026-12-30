import { AppProviders } from "./AppProviders";
import { Navigation } from "./navigation/Navigation";
export default function App() {
  return (
    <AppProviders>
      <Navigation />
    </AppProviders>
  );
}
