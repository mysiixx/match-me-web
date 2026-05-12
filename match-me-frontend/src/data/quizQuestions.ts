export type Archetype = "Visionary" | "Executor" | "Explorer" | "Architect" | "Harmonizer" | "Challenger";

export interface QuizQuestion {
    id: number;
    text: string;
    archetype: Archetype;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
    { id: 1, text: "I spend more time daydreaming about future possibilities than focusing on present realities.", archetype: "Visionary" },
    { id: 2, text: "I often come up with grand ideas but struggle to figure out the step-by-step process to achieve them.", archetype: "Visionary" },
    { id: 3, text: "I prefer to invent a completely new way of doing things rather than following an established method.", archetype: "Visionary" },

    { id: 4, text: "I feel a deep sense of satisfaction when I check items off my to-do list.", archetype: "Executor" },
    { id: 5, text: "If someone gives me a clear goal, I am incredibly efficient at making it happen.", archetype: "Executor" },
    { id: 6, text: "I prefer practical, hands-on tasks over theoretical discussions.", archetype: "Executor" },

    { id: 7, text: "I get bored quickly if I have to do the same routine every single day.", archetype: "Explorer" },
    { id: 8, text: "I am highly adaptable and usually thrive when plans change at the last minute.", archetype: "Explorer" },
    { id: 9, text: "Trying a new hobby, visiting a new place, or learning a random skill is highly energizing to me.", archetype: "Explorer" },

    { id: 10, text: "I naturally organize my environment and create systems to make life more predictable.", archetype: "Architect" },
    { id: 11, text: "I feel anxious or frustrated when a project lacks a clear, structured plan.", archetype: "Architect" },
    { id: 12, text: "I believe that consistency and routine are the keys to long-term success.", archetype: "Architect" },

    { id: 13, text: "I am acutely aware of the emotional atmosphere in a room and try to make sure everyone feels included.", archetype: "Harmonizer" },
    { id: 14, text: "I will often compromise my own preferences to avoid unnecessary arguments with others.", archetype: "Harmonizer" },
    { id: 15, text: "People frequently come to me for emotional support or to help mediate their conflicts.", archetype: "Harmonizer" },

    { id: 16, text: "I enjoy playing devil's advocate to test the strength of an idea or argument.", archetype: "Challenger" },
    { id: 17, text: "I value objective truth and logical efficiency over protecting people's feelings.", archetype: "Challenger" },
    { id: 18, text: "If I see a flaw in a plan, I will speak up immediately, even if it disrupts the group.", archetype: "Challenger" }
];