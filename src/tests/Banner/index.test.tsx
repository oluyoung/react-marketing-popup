import { describe, vi, beforeEach } from "vitest";

describe("Banner trigger components", () => {
  const defaultProps = {
    id: "test-banner",
    open: false,
    onOpenChange: vi.fn(),
    children: <div>Content</div>,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });
});
