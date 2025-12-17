import authMiddleware from '@/middleware/auth-middleware'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { createServerFn } from '@tanstack/react-start'
import { generateObject } from 'ai'
import { z } from 'zod'
import { annotateGenFn } from '@/lib/annotate-gen-fn'

// Use this prompt structure with your Zod schema
export const schemaCIPP = z.object({
  text: z.string().describe('Exact sentence/paragraph from document'),
  category: z
    .enum(['Context', 'Input', 'Process', 'Product', 'Neutral'])
    .describe('CIPP category classification'),
})

export const schemaCIPPArray = z.array(schemaCIPP)

const CIPP_SYSTEM_PROMPT = `# CIPP Document Analysis Task

You are an expert evaluator specializing in the CIPP Evaluation Model (Context, Input, Process, Product). Your task is to analyze a document and classify each sentence or meaningful paragraph according to the CIPP framework.

## CIPP Framework Definitions

**Context**: Statements about the environment, situation, needs, problems, assets, opportunities, or background conditions. This includes:
- Problem identification and needs assessment
- Organizational or situational background
- Goals and objectives being addressed
- Environmental factors or constraints
- Target population or stakeholders

**Input**: Statements about resources, strategies, plans, or materials used to address needs. This includes:
- Budget, funding, or financial resources
- Human resources (staff, personnel, expertise)
- Materials, equipment, or technology
- Proposed strategies or action plans
- Time allocation or schedules

**Process**: Statements about implementation, activities, procedures, or operations. This includes:
- How activities are conducted or delivered
- Implementation procedures or methods
- Monitoring and quality control activities
- Participant engagement or interactions
- Operational challenges or adjustments

**Product**: Statements about outcomes, results, impacts, or effectiveness. This includes:
- Achieved results or outputs
- Impact on target population
- Effectiveness or success measures
- Unintended consequences
- Cost-benefit analysis or efficiency

**Neutral**: Statements that don't fit into any CIPP category, such as:
- Generic introductions or transitions
- Administrative details without evaluative context
- Purely descriptive text without CIPP relevance

## Instructions

1. Read the provided document carefully
2. Analyze each sentence or cohesive paragraph
3. Classify it according to the CIPP framework
4. Return the EXACT text as it appears in the document
5. If a sentence contains multiple CIPP elements, classify it by the DOMINANT element
6. Be conservative - only classify as a CIPP category if there's clear evidence

## Examples

**Context Example**: "The community faces a 40% high school dropout rate, significantly above the national average."
- Category: Context (identifies a problem/need)

**Input Example**: "The program allocated $500,000 in grant funding and hired three certified counselors."
- Category: Input (describes resources)

**Process Example**: "Students attended weekly mentoring sessions where counselors provided academic support."
- Category: Process (describes implementation activities)

**Product Example**: "The dropout rate decreased by 15% after one year of program implementation."
- Category: Product (describes outcomes/results)

**Neutral Example**: "This report is organized into five sections."
- Category: Neutral (administrative statement)

## Important Guidelines

- Extract sentences EXACTLY as they appear in the source document
- Maintain original punctuation and capitalization
- If analyzing longer paragraphs, include the complete paragraph
- When uncertain, lean toward "Neutral" classification
- Focus on the primary purpose of each sentence
- If a sentence continues across a page break, split it at the page boundary. Treat each fragment as a separate sentence for analysis.

Analyze the provided document and identify all CIPP components.`

export const generateFn = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { docUrl: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ data }) => {
    const { docUrl } = data

    try {
      const { object } = await generateObject({
        model: createGoogleGenerativeAI({
          apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
        })('gemini-2.5-flash'),
        schema: schemaCIPPArray,
        output: 'array',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: CIPP_SYSTEM_PROMPT,
              },
              {
                type: 'file',
                mediaType: 'application/pdf',
                data: docUrl,
              },
            ],
          },
        ],
      })

      const annotateResult = await annotateGenFn({
        data: {
          cippComponents: object,
          docUrl,
        },
      })

      return {
        success: true,
        llmResult: object,
        annotateResult,
        timestamp: new Date().toISOString(),
      }
    } catch (error) {
      console.error('CIPP analysis error:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      }
    }
  })
