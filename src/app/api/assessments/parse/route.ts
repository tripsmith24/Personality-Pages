import { NextRequest, NextResponse } from 'next/server';
import { createAnthropicClient, CLAUDE_MODEL } from '@/lib/anthropic';
import type { AssessmentType, ParsedAssessmentData } from '@/types';

async function parsePdf(buffer: Buffer): Promise<string> {
  // pdf-parse has compatibility issues with Next.js server environment
  // For now, we'll use a basic text extraction approach for PDFs
  // or recommend users paste text content directly
  try {
    // Try to extract readable text from PDF buffer
    // PDF text is often stored in plain form within the binary
    const text = buffer.toString('utf-8');

    // Look for text streams in PDF (basic extraction)
    const textMatches: string[] = [];

    // Extract text between BT (begin text) and ET (end text) markers
    const btEtRegex = /BT[\s\S]*?ET/g;
    const matches = text.match(btEtRegex) || [];

    for (const match of matches) {
      // Extract text from Tj and TJ operators
      const tjRegex = /\(([^)]*)\)\s*Tj/g;
      let tjMatch;
      while ((tjMatch = tjRegex.exec(match)) !== null) {
        textMatches.push(tjMatch[1]);
      }
    }

    if (textMatches.length > 0) {
      return textMatches.join(' ');
    }

    // If no text found via operators, try to find readable ASCII sequences
    const readableText = text
      .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (readableText.length > 100) {
      return readableText;
    }

    throw new Error('Could not extract text from PDF');
  } catch {
    throw new Error('PDF parsing failed. Please copy and paste the text content instead.');
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const type = formData.get('type') as AssessmentType;
    const file = formData.get('file') as File | null;
    const text = formData.get('text') as string | null;

    if (!type) {
      return NextResponse.json({ error: 'Assessment type is required' }, { status: 400 });
    }

    let rawText = '';

    // Extract text from file or use provided text
    if (file) {
      const buffer = Buffer.from(await file.arrayBuffer());

      if (file.type === 'application/pdf') {
        try {
          rawText = await parsePdf(buffer);
        } catch {
          return NextResponse.json(
            { error: 'Failed to parse PDF. Please try pasting the text instead.' },
            { status: 400 }
          );
        }
      } else {
        // Assume text file
        rawText = buffer.toString('utf-8');
      }
    } else if (text) {
      rawText = text;
    } else {
      return NextResponse.json(
        { error: 'Please provide either a file or text content' },
        { status: 400 }
      );
    }

    if (!rawText.trim()) {
      return NextResponse.json(
        { error: 'No text content found in the provided input' },
        { status: 400 }
      );
    }

    // Parse assessment using Claude
    const parsedData = await parseAssessmentWithAI(type, rawText);

    return NextResponse.json({
      rawText: rawText.slice(0, 5000), // Limit stored raw text
      parsedData,
    });
  } catch (error) {
    console.error('Assessment parse error:', error);
    return NextResponse.json(
      { error: 'Failed to parse assessment. Please try again or enter manually.' },
      { status: 500 }
    );
  }
}

async function parseAssessmentWithAI(
  type: AssessmentType,
  rawText: string
): Promise<ParsedAssessmentData> {
  const anthropic = createAnthropicClient();

  const systemPrompt = getSystemPrompt(type);
  const userPrompt = `Here is the assessment text to parse:\n\n${rawText.slice(0, 15000)}`;

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 2000,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const content = response.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from AI');
  }

  // Extract JSON from response
  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Could not extract structured data from AI response');
  }

  const parsed = JSON.parse(jsonMatch[0]);

  // Add type field and validate
  return { ...parsed, type };
}

function getSystemPrompt(type: AssessmentType): string {
  const baseInstruction = `You are an expert at parsing personality assessment results. Extract the key data from the assessment text and return it as valid JSON. Be precise and only extract information that is clearly stated in the text. If a field cannot be determined, use null or an empty array as appropriate.`;

  const typeSpecificInstructions: Record<AssessmentType, string> = {
    working_genius: `
${baseInstruction}

Extract Working Genius results. The 6 types are: Wonder, Invention, Discernment, Galvanizing, Enablement, Tenacity.
Each person has 2 Geniuses (natural strengths), 2 Competencies (can do but not energizing), and 2 Frustrations (draining).

Return JSON in this exact format:
{
  "geniuses": ["Type1", "Type2"],
  "competencies": ["Type3", "Type4"],
  "frustrations": ["Type5", "Type6"]
}`,

    cliftonstrengths: `
${baseInstruction}

Extract CliftonStrengths (StrengthsFinder) themes. There are 34 possible themes.
The results typically show themes ranked by strength.

Return JSON in this exact format:
{
  "themes": [
    { "rank": 1, "name": "ThemeName" },
    { "rank": 2, "name": "ThemeName" },
    ...
  ]
}

Include as many themes as are listed in the results (typically Top 5 or all 34).`,

    enneagram: `
${baseInstruction}

Extract Enneagram results. Core types are 1-9, wings are adjacent numbers, variants are sp/so/sx.

Type names:
1 = The Reformer, 2 = The Helper, 3 = The Achiever, 4 = The Individualist,
5 = The Investigator, 6 = The Loyalist, 7 = The Enthusiast, 8 = The Challenger, 9 = The Peacemaker

Return JSON in this exact format:
{
  "core_type": 4,
  "type_name": "The Individualist",
  "wing": 5,
  "instinctual_variant": "sp"
}

Use null for wing and instinctual_variant if not specified.`,

    big_five: `
${baseInstruction}

Extract Big Five (OCEAN) personality scores. The five traits are:
- Openness (to experience)
- Conscientiousness
- Extraversion
- Agreeableness
- Neuroticism (sometimes shown as Emotional Stability, which is inverse)

Scores may be percentiles (0-100), raw scores, or sten scores (1-10).

Return JSON in this exact format:
{
  "openness": 75,
  "conscientiousness": 60,
  "extraversion": 45,
  "agreeableness": 80,
  "neuroticism": 30,
  "scale": "percentile"
}

The scale should be "percentile", "raw", or "sten".`,

    mbti: `
${baseInstruction}

Extract MBTI (Myers-Briggs) results. The four dimensions are:
- Extraversion (E) vs Introversion (I)
- Sensing (S) vs Intuition (N)
- Thinking (T) vs Feeling (F)
- Judging (J) vs Perceiving (P)

Return JSON in this exact format:
{
  "four_letter": "INTJ",
  "extraversion_introversion": { "preference": "I", "strength": 75 },
  "sensing_intuition": { "preference": "N", "strength": 88 },
  "thinking_feeling": { "preference": "T", "strength": 62 },
  "judging_perceiving": { "preference": "J", "strength": 55 }
}

Strength is typically a percentage (51-100) indicating how clear the preference is.
If strength is not specified, estimate based on language like "slight", "moderate", "clear", "very clear".`,

    predictive_index: `
${baseInstruction}

Extract Predictive Index Behavioral Assessment results. The four factors are:
- A (Dominance) - drive to exert influence
- B (Extraversion) - drive for social interaction
- C (Patience) - drive for consistency and stability
- D (Formality) - drive to conform to rules

Scores typically range from 0-100 or are shown as low/mid/high.

Return JSON in this exact format:
{
  "a_dominance": 75,
  "b_extraversion": 60,
  "c_patience": 30,
  "d_formality": 45,
  "pattern": "Strategist"
}

Pattern is the Reference Profile name if mentioned (e.g., Strategist, Maverick, Captain, etc.). Use null if not specified.`,

    hogan: `
${baseInstruction}

Extract Hogan Assessment results. There are three main assessments:
- HPI (Hogan Personality Inventory) - bright side personality
- HDS (Hogan Development Survey) - derailment risks
- MVPI (Motives, Values, Preferences Inventory) - core drivers

Scores are typically percentiles.

Return JSON in this exact format:
{
  "hpi": {
    "Adjustment": 65,
    "Ambition": 80,
    ...
  },
  "hds": {
    "Excitable": 45,
    "Skeptical": 30,
    ...
  },
  "mvpi": {
    "Recognition": 70,
    "Power": 55,
    ...
  }
}

Only include scales that are present in the results. Use empty objects {} for assessments not present.`,
  };

  return typeSpecificInstructions[type] || baseInstruction;
}
