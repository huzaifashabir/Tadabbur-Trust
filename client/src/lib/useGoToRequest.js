import { useLocation, useNavigate } from "react-router-dom";

// A custom hook: scrolls to a section of the Home page.
// useGoToRequest()          -> the request form (id "request")
// useGoToRequest("donate")  -> the donate section
// If we are on another page, it goes Home first, then scrolls.
export default function useGoToRequest(id = "request") {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return () => {
    if (pathname === "/") {
      // IMPROVEMENT: no "behavior" here, so the CSS decides. People who turned off
      // animations on their phone get an instant jump instead of a smooth slide.
      document.getElementById(id)?.scrollIntoView();
    } else {
      navigate({ pathname: "/", hash: `#${id}` });
    }
  };
}
