import { describe, vi, beforeEach } from "vitest";
import * as useExitIntentTriggerModule from "../../hooks/useExitIntentTrigger";
import * as usePersistenceModule from "../../hooks/usePersistence";

describe("SlideIn trigger components", () => {
  const defaultProps = {
    id: "test-slidein",
    open: false,
    onOpenChange: vi.fn(),
    children: <div>Content</div>,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("SlideInByExit", () => {
    const markSeenMock = vi.fn();
    const hasSeenMock = vi.fn();

    beforeEach(() => {
      vi.spyOn(useExitIntentTriggerModule, "useExitIntentTrigger").mockReturnValue([true, vi.fn()] as const);
      vi.spyOn(usePersistenceModule, "usePersistence").mockReturnValue({
        markSeen: markSeenMock,
        hasSeen: hasSeenMock,
        clear: vi.fn(),
      });
    });
  });
});
