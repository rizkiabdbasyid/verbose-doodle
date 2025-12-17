import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

// Schema for CIPP component
const schemaCIPP = z.object({
  text: z.string().describe('Exact sentence/paragraph from document'),
  category: z
    .enum(['Context', 'Input', 'Process', 'Product', 'Neutral'])
    .describe('CIPP category classification'),
})

// Annotation function that processes CIPP components
export const annotateGenFn = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { cippComponents: Array<any>; docUrl: string }) => data)
  .handler(async ({ data }) => {
    const { cippComponents, docUrl } = data

    try {
      // Process and annotate the CIPP components
      const annotatedComponents = cippComponents.map((component: any, index: number) => ({
        id: `cipp-${index}`,
        ...component,
        timestamp: new Date().toISOString(),
        docUrl,
      }))

      // Store annotations (implement your storage logic here)
      console.log('Annotated components:', annotatedComponents)

      return {
        success: true,
        count: annotatedComponents.length,
        components: annotatedComponents,
      }
    } catch (error) {
      console.error('Annotation error:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  })
