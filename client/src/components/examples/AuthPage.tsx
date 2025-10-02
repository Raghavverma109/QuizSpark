import { AuthPage } from "../AuthPage";
import { ThemeProvider } from "../ThemeProvider";

export default function AuthPageExample() {
  return (
    <ThemeProvider>
      <AuthPage type="login" />
    </ThemeProvider>
  );
}
