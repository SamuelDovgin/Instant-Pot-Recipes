import { createRoot } from "react-dom/client";
import { Diary } from "../app/diary";
import "../app/globals.css";

createRoot(document.getElementById("root")!).render(<Diary browserStorage />);
