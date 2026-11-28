import { Diary } from "./diary";
import { chatGPTSignInPath } from "./chatgpt-auth";

export default function Page() {
  return <Diary signInUrl={chatGPTSignInPath("/")} />;
}
