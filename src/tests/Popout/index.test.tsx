import { describe, vi, beforeEach } from "vitest";

describe("Popout Trigger Components", () => {
  const defaultProps = {
    id: "test-popout",
    open: false,
    onOpenChange: vi.fn(),
    children: <div>Content</div>,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

});
