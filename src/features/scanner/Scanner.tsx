import { useState } from "react";
import type { AxeResults } from "../../types";
import type { ScanResponse } from "../../messages";
import { SCAN_MESSAGE } from "../../messages";
import PreScan from "./PreScan";
import NoIssue from "./NoIssue";
import Loader from "./Loader";
import Results from "./Results";
import {
  getActiveTab,
  isBlockedPage,
  preparePage,
  sendToPage,
} from "../../lib/page";

const Scanner = () => {
  // Uses a union type (<AxeResults | null>) to allow the value to be either a AxeResults OR a null
  const [results, setResults] = useState<AxeResults | null>(null);

  // null until something goes wrong, then it becomes a string message. value can be a string or null
  const [error, setError] = useState<string | null>(null);

  // true while axe-core is running, false otherwise
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleScan = async () => {
    // reset everything before each scan soresults don't linger
    setIsLoading(true);
    setResults(null);
    setError(null);

    // find the tab the user is actually looking at (see lib/page.ts)
    const tab = await getActiveTab();

    // if there's no tab id, we can't scan stop here and tell the user why. we will need to add much more robust error handling later
    if (!tab?.id || isBlockedPage(tab.url)) {
      setError(
        "This page can't be scanned. Chrome blocks extensions on browser homepages and internal pages for security reasons.",
      );
      setIsLoading(false);
      return;
    }

    // inject content.js and open the clean-up port (see lib/page.ts)
    await preparePage(tab.id);

    // SCAN_MESSAGE is a typed constant from messages.ts so we never typo the message type.
    // https://developer.chrome.com/docs/extensions/reference/api/tabs#method-sendMessage
    try {
      // <ScanResponse> tells TypeScript what shape to expect back (defined in messages.ts).
      const response = await sendToPage<ScanResponse>(tab.id, SCAN_MESSAGE);
      // TypeScript types disappear before your code runs. They only help while you're writing code, not while it's running.
      // So when data comes from outside your code (an API for example), TypeScript can't actually check it. as just tells TypeScript to trust you, it doesn't verify anything.
      // To really check that data, you need real code that runs and looks at it. Zod is a common tool for that. You could also write your own check by hand.
      console.log("Scan results:", response.results);
      // v.impact can only be "moderate" | "serious" | "critical" per our own
      // type, so comparing it to "minor" is proven impossible and TS blocks it.
      // This cast tells TS to treat it as a plain string instead
      // we told typescript to treat the response.result as an axeresult, now we are telling it to treat v.impact as a string
      const filteredViolations = response.results.violations.filter(
        (v) => (v.impact as string) !== "minor",
      );

      const newResults: AxeResults = { violations: filteredViolations };
      console.log("Filtered results:", newResults);

      setResults(newResults);
    } catch {
      setError(
        "Could not connect to the page. Try reloading the tab you want to scan.",
      );
    } finally {
      // finally always runs whether the scan worked or crashed.
      // keeps us from writing setIsLoading(false) twice in both try and catch.
      setIsLoading(false);
    }
  };

  return (
    <section aria-label="Accessibility Scanner" className="h-full ">
      {/* Error State: FYI an error will still show in console, but this error msg is whats happening. */}

      {isLoading ? (
        <Loader />
      ) : !results ? (
        <PreScan error={error} onScan={handleScan} />
      ) : // just change === to > to test no issue
      results.violations.length === 0 ? (
        <NoIssue onScan={handleScan} />
      ) : (
        <Results results={results} onRescan={handleScan} />
      )}
    </section>
  );
};
export default Scanner;
