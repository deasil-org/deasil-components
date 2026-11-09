import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import "@testing-library/jest-dom/vitest";

// Testing Library only auto-cleans when vitest runs with globals enabled,
// which this package does not. Without this, every render stays in the
// document and the second test in a file finds two of everything.
afterEach(cleanup);
