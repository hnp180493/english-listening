// Shared by the chat's tests: a mocked fetch that tells the two requests of a "Gửi" apart (docs/chat.md §2), the person's
// answer and the review of what the learner wrote (./review), whatever the provider's wire format.
import { mockFetch, type FetchCall, type Responder } from '../ai/aiTestUtils';

export interface ChatCalls {
  /** The requests for an answer. */
  turns: FetchCall[];
  /** The requests for a review. */
  reviews: FetchCall[];
}

/** Whether a request asks for a review. */
export const isReview = (c: FetchCall): boolean => JSON.stringify(c.body).includes('You check the English of');

/** `review` absent: the review's request gets a 500 (it fails quietly). */
export function mockChat(turn: Responder, review: Responder = () => new Response('{}', { status: 500 })): ChatCalls {
  const calls: ChatCalls = { turns: [], reviews: [] };
  mockFetch((c) => {
    const list = isReview(c) ? calls.reviews : calls.turns;
    list.push(c);
    return (isReview(c) ? review : turn)(c, list.length - 1);
  });
  return calls;
}
