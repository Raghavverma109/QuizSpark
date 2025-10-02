import { QuizCreator } from "../QuizCreator";
import { ThemeProvider } from "../ThemeProvider";

export default function QuizCreatorExample() {
  return (
    <ThemeProvider>
      <QuizCreator />
    </ThemeProvider>
  );
}
