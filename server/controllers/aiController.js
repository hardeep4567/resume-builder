import Resume from "../models/Resume.js";
import groq from "../configs/ai.js";

const cleanProfessionalSummary = (content = "") =>
    content
        .replace(/\bresults?[-\s]driven\b[:,]?\s*/gi, "")
        .replace(/\s{2,}/g, " ")
        .trim()
        .replace(/^./, character => character.toUpperCase());

const enforceSentenceCount = (text, min = 4, max = 5) => {
    const normalized = text.replace(/\n+/g, " ").replace(/\s{2,}/g, " ").trim();
    const sentences = normalized.match(/[^.!?]+[.!?]+/g) || [normalized];
    if (sentences.length <= max) return normalized;
    return sentences.slice(0, max).join(" ").trim();
};

export const enhanceProfessionalSummary = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (!userContent) {
            return res.status(400).json({ message: 'Missing required fields' })
        }

        const response = await groq.chat.completions.create({
            model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
            messages: [
                {
                    role: "system",
                    content: `Rewrite the user's professional summary for a resume.

Rules:
- Return exactly 4-5 short sentences, with no heading, bullets, or alternatives.
- Start directly with the person's job title or profession.
- Use simple, clear English and short sentences.
- Preserve the user's profession, skills, achievements, and numbers.
- Never invent metrics, experience, responsibilities, or business results.
- Remove promotional filler and generic clichés, including "results-driven", "highly motivated", "dynamic professional", "passionate", and "proven track record", even when they appear in the user's text.
- Do not repeat the same idea or keyword.
- Use natural, specific, ATS-friendly language.
- Keep the response between 200 and 400 words.`
                },
                {
                    role: "user",
                    content: userContent,
                },
            ],
            temperature: 0,
        })

        const enhancedContent = enforceSentenceCount(
            cleanProfessionalSummary(response.choices[0].message.content),
            4,
            5
        );
        return res.status(200).json({ enhancedContent })
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}


export const enhanceJobDescription = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (!userContent) {
            return res.status(400).json({ message: 'Missing required fields' })
        }

        const response = await groq.chat.completions.create({
            model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
            messages: [
                {
                    role: "system",
                    content: "You are an expert in resume writing. Your task is to enhance the job description of a resume. The job description should be only in 1-2 sentence also highlighting key responsibilities and achievements. Use action verbs and quantifiable results where possible. Make it ATS-friendly. and only return text no options or anything else."
                },
                {
                    role: "user",
                    content: userContent,
                },
            ],
        })

        const enhancedContent = response.choices[0].message.content;
        return res.status(200).json({ enhancedContent })
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}

// controller for uploading a resume to the database
// POST: /api/ai/upload-resume
export const uploadResume = async (req, res) => {
    try {

        const { resumeText, title } = req.body;
        const userId = req.userId;

        if (!resumeText) {
            return res.status(400).json({ message: 'Missing required fields' })
        }

        const systemPrompt = "You are an expert AI Agent to extract data from resume."

        const userPrompt = `extract data from this resume: ${resumeText}
        
        Provide data in the following JSON format with no additional text before or after:

        {
        professional_summary: { type: String, default: '' },
        skills: [{ type: String }],
        personal_info: {
            image: {type: String, default: '' },
            full_name: {type: String, default: '' },
            profession: {type: String, default: '' },
            email: {type: String, default: '' },
            phone: {type: String, default: '' },
            location: {type: String, default: '' },
            linkedin: {type: String, default: '' },
            website: {type: String, default: '' },
        },
        experience: [
            {
                company: { type: String },
                position: { type: String },
                start_date: { type: String },
                end_date: { type: String },
                description: { type: String },
                is_current: { type: Boolean },
            }
        ],
        project: [
            {
                name: { type: String },
                type: { type: String },
                description: { type: String },
            }
        ],
        education: [
            {
                institution: { type: String },
                degree: { type: String },
                field: { type: String },
                graduation_date: { type: String },
                gpa: { type: String },
            }
        ],          
        }
        `;

        const response = await groq.chat.completions.create({
            model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
            messages: [
                {
                    role: "system",
                    content: systemPrompt
                },
                {
                    role: "user",
                    content: userPrompt,
                },
            ],
            response_format: { type: 'json_object' }
        })

        const extractedData = response.choices[0].message.content;
        const parsedData = JSON.parse(extractedData)
        const newResume = await Resume.create({ userId, title, ...parsedData })

        res.json({ resumeId: newResume._id })
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}
