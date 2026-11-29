import { useEffect } from "react";

// IMPROVEMENT: in a React single-page site the tab title never changes by itself.
// This small hook sets a title for each page, which helps people with several
// tabs open, and screen reader users hear the new page name.
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
