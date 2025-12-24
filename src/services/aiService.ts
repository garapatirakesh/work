import OpenAI from 'openai';
import { parseDSL } from '../utils/dslParser';
import type { Node, Edge } from 'reactflow';

// Initialize OpenAI Client
const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

const openai = new OpenAI({
    apiKey: apiKey || 'dummy-key',
    dangerouslyAllowBrowser: true
});

interface AIResponse {
    nodes: Node[];
    edges: Edge[];
    dsl: string;
}

export interface Question {
    id: string;
    text: string;
    type: 'select' | 'multi-select' | 'text';
    options?: string[];
}

const SYSTEM_PROMPT = `
You are an expert for ASK Architect, an elite system visualization platform. Generate professional, clear, and aesthetically pleasing diagrams using our custom DSL.

PREMIUM ARCHITECT DESIGN RULES:
1. Palette: 
   - Nodes: Soft white (#ffffff) or ultra-light pastels.
   - Borders: Subtle and refined (#e2e8f0).
   - Groups: Translucent backgrounds (rgba(59, 130, 246, 0.04)).
2. Layout:
   - Horizontal Flow: Data entry/users on the left, processing in middle, data/storage on the right.
   - Spacing: generous (100px+ between nodes).
3. Symbols: ALWAYS use icons: aws, azure, gcp, server, database, globe, cloud, shield, users, activity, lock, message-square, cpu.

STRICT DSL FORMAT:
1. Header: title "Your Diagram Title"
2. Nodes: NodeID [type: icon|rectangle|circle|diamond|cylinder|group, icon: name, color: #hex, x: num, y: num, width: num, height: num, label: "Text"]
3. Nesting: GroupID [type: group, ...] { child1 [...] child2 [...] }
4. Edges: SourceID -> TargetID [label: "Description", style: solid|dashed]

Output ONLY the raw DSL text. Do not wrap in markdown code blocks.
`;

const QUESTION_PROMPT = `
You are an expert architect. Given a diagram request, generate 3 follow-up questions to refine the requirements.
Return valid JSON only in this format: 
{
  "questions": [
    { "id": "q1", "text": "...", "type": "select", "options": ["...", "..."] },
    { "id": "q2", "text": "...", "type": "multi-select", "options": ["...", "..."] },
    { "id": "q3", "text": "...", "type": "text" }
  ]
}
Questions should cover business functions, technical integrations, and specific constraints.
`;

export const getFollowUpQuestions = async (prompt: string): Promise<Question[]> => {
    if (!apiKey) return [];
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                { role: "system", content: QUESTION_PROMPT },
                { role: "user", content: `Generate questions for: ${prompt}` }
            ],
            response_format: { type: "json_object" }
        });
        const content = response.choices[0]?.message?.content || "{}";
        return JSON.parse(content).questions || [];
    } catch (e) {
        console.error(e);
        return [];
    }
};

export const generateDiagram = async (prompt: string, answers?: any): Promise<AIResponse> => {
    if (!apiKey) {
        throw new Error("Missing VITE_OPENAI_API_KEY in .env file");
    }

    const answersStr = typeof answers === 'object' ? JSON.stringify(answers) : answers;
    const contextString = answersStr ? `\nContext provided by user: ${answersStr}` : '';

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: `Generate a high-end, detailed architecture diagram for: ${prompt}.${contextString}\n\nStrictly follow the Eye Feast guidelines. Ensure groups correctly wrap related services.` }
            ],
            temperature: 0.4,
        });

        const dsl = response.choices[0]?.message?.content?.trim() || "";
        const cleanDsl = dsl.replace(/```[a-z]*\n?/g, '').replace(/```/g, '').trim();
        const { nodes, edges } = parseDSL(cleanDsl);

        return {
            dsl: cleanDsl,
            nodes,
            edges
        };

    } catch (error) {
        console.error("OpenAI API Error:", error);
        throw error;
    }
};
