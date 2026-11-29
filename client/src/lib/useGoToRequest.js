import { useLocation, useNavigate } from "react-router-dom";

// A custom hook: scrolls to the request form.
// If we are on another page, it goes Home first, then scrolls.
export default function useGoToRequest() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return () => {
    if (pathname === "/") {
      document
        .getElementById("request")
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate({ pathname: "/", hash: "#request" });
    }
  };
}
