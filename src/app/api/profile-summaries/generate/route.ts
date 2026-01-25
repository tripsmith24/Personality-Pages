import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAnthropicClient, CLAUDE_MODEL } from '@/lib/anthropic';
import type {
  Assessment,
  ProfileSummaryContent,
  ParsedAssessmentData,
  WorkingGeniusData,
  CliftonStrengthsData,
  BigFiveData,
  EnneagramData,
  PredictiveIndexData,
  MBTIData,
  HoganData,
} from '@/types';

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch all confirmed assessments for the user
    const { data: assessments, error: fetchError } = await supabase
      .from('assessments')
      .select('*')
      .eq('user_id', user.id)
      .eq('confirmed', true)
      .order('created_at', { ascending: false });

    if (fetchError) {
      console.error('Error fetching assessments:', fetchError);
      return NextResponse.json(
        { error: 'Failed to fetch assessments' },
        { status: 500 }
      );
    }

    if (!assessments || assessments.length === 0) {
      return NextResponse.json(
        { error: 'No confirmed assessments found. Please upload at least one assessment first.' },
        { status: 400 }
      );
    }

    // Format assessments for the AI prompt
    const assessmentSummary = formatAssessmentsForPrompt(assessments as Assessment[]);

    // Generate profile summary using Claude
    const summaryContent = await generateProfileSummary(assessmentSummary);

    // Get the current version number
    const { data: existingSummary } = await supabase
      .from('profile_summaries')
      .select('version')
      .eq('user_id', user.id)
      .order('version', { ascending: false })
      .limit(1)
      .single();

    const newVersion = existingSummary ? existingSummary.version + 1 : 1;

    // Save the new summary
    const { data: savedSummary, error: saveError } = await supabase
      .from('profile_summaries')
      .insert({
        user_id: user.id,
        content: summaryContent,
        version: newVersion,
      })
      .select()
      .single();

    if (saveError) {
      console.error('Error saving summary:', saveError);
      return NextResponse.json(
        { error: 'Failed to save profile summary' },
        { status: 500 }
      );
    }

    return NextResponse.json({ summary: savedSummary });
  } catch (error) {
    console.error('Profile summary generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate profile summary. Please try again.' },
      { status: 500 }
    );
  }
}

function formatAssessmentsForPrompt(assessments: Assessment[]): string {
  const sections: string[] = [];

  for (const assessment of assessments) {
    const data = assessment.parsed_data as ParsedAssessmentData | null;
    if (!data) continue;

    switch (data.type) {
      case 'working_genius': {
        const wg = data as WorkingGeniusData;
        sections.push(`
## Working Genius Assessment
- **Geniuses (natural strengths):** ${wg.geniuses.join(', ')}
- **Competencies (capable but not energizing):** ${wg.competencies.join(', ')}
- **Frustrations (draining activities):** ${wg.frustrations.join(', ')}
`);
        break;
      }

      case 'cliftonstrengths': {
        const cs = data as CliftonStrengthsData;
        const themes = cs.themes
          .slice(0, 10)
          .map((t) => `${t.rank}. ${t.name}`)
          .join('\n');
        sections.push(`
## CliftonStrengths Assessment
Top themes:
${themes}
`);
        break;
      }

      case 'big_five': {
        const bf = data as BigFiveData;
        sections.push(`
## Big Five (OCEAN) Assessment
Scale: ${bf.scale}
- **Openness:** ${bf.openness}
- **Conscientiousness:** ${bf.conscientiousness}
- **Extraversion:** ${bf.extraversion}
- **Agreeableness:** ${bf.agreeableness}
- **Neuroticism:** ${bf.neuroticism}
`);
        break;
      }

      case 'enneagram': {
        const en = data as EnneagramData;
        const wing = en.wing ? `w${en.wing}` : '';
        const variant = en.instinctual_variant || '';
        sections.push(`
## Enneagram Assessment
- **Core Type:** ${en.core_type} - ${en.type_name} ${wing}
- **Instinctual Variant:** ${variant || 'Not specified'}
`);
        break;
      }

      case 'predictive_index': {
        const pi = data as PredictiveIndexData;
        sections.push(`
## Predictive Index Assessment
- **Dominance (A):** ${pi.a_dominance}
- **Extraversion (B):** ${pi.b_extraversion}
- **Patience (C):** ${pi.c_patience}
- **Formality (D):** ${pi.d_formality}
${pi.pattern ? `- **Reference Profile:** ${pi.pattern}` : ''}
`);
        break;
      }

      case 'mbti': {
        const mbti = data as MBTIData;
        sections.push(`
## MBTI Assessment
- **Type:** ${mbti.four_letter}
- **E/I:** ${mbti.extraversion_introversion.preference} (${mbti.extraversion_introversion.strength}% clarity)
- **S/N:** ${mbti.sensing_intuition.preference} (${mbti.sensing_intuition.strength}% clarity)
- **T/F:** ${mbti.thinking_feeling.preference} (${mbti.thinking_feeling.strength}% clarity)
- **J/P:** ${mbti.judging_perceiving.preference} (${mbti.judging_perceiving.strength}% clarity)
`);
        break;
      }

      case 'hogan': {
        const hogan = data as HoganData;
        const formatScales = (scales: Record<string, number>) =>
          Object.entries(scales)
            .map(([k, v]) => `  - ${k}: ${v}`)
            .join('\n');

        sections.push(`
## Hogan Assessment
${Object.keys(hogan.hpi).length > 0 ? `**HPI (Bright Side):**\n${formatScales(hogan.hpi)}` : ''}
${Object.keys(hogan.hds).length > 0 ? `**HDS (Derailers):**\n${formatScales(hogan.hds)}` : ''}
${Object.keys(hogan.mvpi).length > 0 ? `**MVPI (Values):**\n${formatScales(hogan.mvpi)}` : ''}
`);
        break;
      }
    }
  }

  return sections.join('\n');
}

async function generateProfileSummary(
  assessmentData: string
): Promise<ProfileSummaryContent> {
  const anthropic = createAnthropicClient();

  const systemPrompt = `You are an expert personality psychologist and executive coach who synthesizes insights from multiple personality assessments. Your task is to create a comprehensive, actionable personality profile based on the assessment data provided.

Your analysis should:
- Identify patterns and themes that appear across multiple assessments
- Highlight both strengths and growth areas
- Be practical and actionable, not just descriptive
- Use warm but professional language
- Avoid jargon - explain concepts in accessible terms
- Be specific rather than generic

Return your analysis as valid JSON with exactly these 8 fields:

{
  "summary": "A 2-3 sentence overview of this person's core personality - who they are at their best and what drives them. This should feel like a personal introduction.",

  "communication_conflict": "How this person naturally communicates, what they need from others in conversations, and how they typically handle disagreement or conflict. Include practical tips for working with them.",

  "decision_making": "How this person approaches decisions - do they need data, time to process, input from others? What kind of decisions energize vs. drain them?",

  "stress_depletion": "What causes this person stress or depletes their energy? What are the warning signs they're running low? What environmental factors should they avoid?",

  "blind_spots": "Potential blind spots or growth edges based on their assessment patterns. Frame these constructively - areas where self-awareness can help them grow.",

  "team_needs": "What this person needs from their team and work environment to thrive. What kind of support, autonomy, or structure works best for them?",

  "tired_leadership": "How this person might show up differently when tired, stressed, or under pressure. What derailers or shadow behaviors might emerge?",

  "best_fit_roles": "Types of roles, projects, or environments where this person would naturally excel. What kind of work aligns with their strengths and energizes them?"
}

Each field should be 2-4 sentences, specific and actionable. Do not use bullet points in the values - write in flowing prose.`;

  const userPrompt = `Please analyze the following assessment results and create a comprehensive personality profile:

${assessmentData}

Return only valid JSON matching the structure specified, with no additional text or explanation.`;

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 3000,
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

  const parsed = JSON.parse(jsonMatch[0]) as ProfileSummaryContent;

  // Validate all required fields are present
  const requiredFields: (keyof ProfileSummaryContent)[] = [
    'summary',
    'communication_conflict',
    'decision_making',
    'stress_depletion',
    'blind_spots',
    'team_needs',
    'tired_leadership',
    'best_fit_roles',
  ];

  for (const field of requiredFields) {
    if (!parsed[field] || typeof parsed[field] !== 'string') {
      throw new Error(`Missing or invalid field: ${field}`);
    }
  }

  return parsed;
}
