import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { TooltipProvider } from "@/components/ui/Tooltip";
import { BotCard } from "@/components/chat/BotCard";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { RatingControl } from "@/components/chat/RatingControl";
import { TypingIndicator } from "@/components/chat/TypingIndicator";

function withProviders(ui) {
  return (
    <MemoryRouter>
      <TooltipProvider>{ui}</TooltipProvider>
    </MemoryRouter>
  );
}

describe("Chat composites accessibility and interactions", () => {
  it("BotCard passes axe and renders single accessible stretched link", async () => {
    const bot = {
      _id: "bot-1",
      slug: "gym-bot",
      name: "Gym & Fitness Coach",
      category: "fitness",
      description: "Strength splits and protein guidance.",
      allowedTopics: ["workout", "protein", "hypertrophy"],
    };
    const { container } = render(withProviders(<BotCard bot={bot} />));
    expect(screen.getByRole("link", { name: "Gym & Fitness Coach" })).toHaveAttribute(
      "href",
      "/chat/gym-bot"
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("MessageBubble renders user, refused OffTopicNotice, and error Retry cleanly", async () => {
    const onRetry = vi.fn();
    const { container } = render(
      withProviders(
        <>
          <MessageBubble
            message={{ _id: "m1", role: "user", content: "Hello coach", createdAt: new Date().toISOString() }}
            botSlug="gym-bot"
          />
          <MessageBubble
            message={{ _id: "m2", role: "assistant", status: "refused", content: "Outside gym scope." }}
            botSlug="gym-bot"
          />
          <MessageBubble
            message={{ _id: "m3", role: "assistant", status: "error", content: "Network timeout" }}
            botSlug="gym-bot"
            onRetry={onRetry}
          />
          <TypingIndicator botName="Gym Coach" />
        </>
      )
    );

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status", { name: "Gym Coach is typing" })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("ChatComposer submits on Enter, prevents Shift+Enter submit, and switches to Stop while streaming", async () => {
    const onSend = vi.fn();
    const onStop = vi.fn();

    const { rerender, container } = render(
      withProviders(<ChatComposer onSend={onSend} onStop={onStop} isStreaming={false} />)
    );

    const textbox = screen.getByLabelText("Message input");
    await userEvent.type(textbox, "Line 1{Shift>}{Enter}{/Shift}Line 2");
    expect(onSend).not.toHaveBeenCalled();

    await userEvent.keyboard("{Enter}");
    expect(onSend).toHaveBeenCalledWith("Line 1\nLine 2");

    rerender(withProviders(<ChatComposer onSend={onSend} onStop={onStop} isStreaming={true} />));
    const stopBtn = screen.getByRole("button", { name: "Stop generating" });
    await userEvent.click(stopBtn);
    expect(onStop).toHaveBeenCalledTimes(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("RatingControl supports arrow-key navigation and toggles selection", async () => {
    const onRate = vi.fn();
    const { container } = render(
      <RatingControl value={null} onRate={onRate} mode="stars" />
    );

    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(5);

    radios[0].focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(radios[1]).toHaveFocus();

    await userEvent.click(radios[3]);
    expect(onRate).toHaveBeenCalledWith(4);
    expect(await axe(container)).toHaveNoViolations();
  });
});
