import { anthropicClient } from '../lib/clients.js'
import { config } from '../config/env.js'

const styleInstructions = {
  none: 'Create a detailed, vivid prompt optimized for AI image generation.',
  photorealistic: 'Create a photorealistic prompt with: specific camera (85mm portrait lens, wide-angle), lighting (golden hour, studio, natural), composition details, realistic textures, and mood. Use photography terminology.',
  infographic: 'Create an infographic prompt with: clear data visualization, hierarchical layout, icons and symbols, consistent color scheme, readable typography, clean sections, and professional design elements.',
  webdesign: 'Create a web design UI prompt with: modern interface elements, clear navigation, hero sections, card layouts, call-to-action buttons, responsive design hints, and contemporary color palette (gradients welcome).',
  logo: 'Create a logo/icon prompt with: minimalist design, scalable vector style, memorable silhouette, limited color palette (2-3 colors), negative space usage, and brand-appropriate aesthetics.',
  product: 'Create a product photography prompt with: clean background (white/gradient), professional lighting setup, multiple angles hint, reflections, shadows, and commercial appeal.',
  portrait: 'Create a portrait prompt with: subject description, facial expression, lighting style (Rembrandt, butterfly, split), background bokeh, eye-level or specific angle, and emotional mood.',
  landscape: 'Create a landscape prompt with: time of day, weather conditions, foreground/midground/background elements, atmospheric perspective, and sense of scale.',
  illustration: 'Create an illustration prompt with: artistic style reference, line work quality, color palette mood, character design elements, and storytelling composition.',
  digital_art: 'Create a digital art prompt with: specific art movement influence, color theory application, texture details, mood lighting, and creative composition.',
  anime: 'Create an anime/manga prompt with: character design (eyes, hair, proportions), dynamic pose, speed lines or effects, cel-shading hint, and genre-appropriate aesthetics.',
  oil_painting: 'Create an oil painting prompt with: brushstroke style, color mixing, canvas texture, classical composition, and master painter influence (Rembrandt, Monet, Van Gogh style).',
  watercolor: 'Create a watercolor prompt with: wet-on-wet or wet-on-dry technique, color bleeding effects, paper texture, soft edges, and transparent layering.',
  sketch: 'Create a sketch/drawing prompt with: pencil or ink medium, cross-hatching or shading technique, line weight variation, and artistic looseness.',
  '3d_render': 'Create a 3D render prompt with: material properties (metallic, glass, matte), lighting setup (HDRI, three-point), render engine style (Octane, Blender), and geometric precision.',
  cinematic: 'Create a cinematic prompt with: film aspect ratio hint, dramatic lighting, depth of field, color grading style, and movie scene composition.',
  architecture: "Create an architecture prompt with: building style (modern, classical, brutalist), perspective (eye-level, aerial, worm's eye), time of day lighting, and environmental context.",
  fashion: 'Create a fashion prompt with: garment details, fabric textures, model pose, runway or editorial style, and trend-appropriate aesthetics.',
  food: 'Create a food photography prompt with: plating style, garnish details, steam/freshness hints, table setting, and appetizing lighting (backlit, soft diffused).',
  abstract: 'Create an abstract art prompt with: color relationships, geometric or organic shapes, movement and flow, texture contrasts, and emotional expression through form.',
}

export const enhancePrompt = async ({ prompt, style = 'none' }) => {
  if (!prompt) throw new Error('Prompt is required')
  if (!config.anthropicKey) throw new Error('ANTHROPIC_API_KEY is not configured')
  const styleGuide = styleInstructions[style] || styleInstructions.none

  const message = await anthropicClient.messages.create({
    model: config.anthropicModel,
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `You are an expert prompt engineer for AI image generation.

STYLE: ${style.toUpperCase()}
${styleGuide}

USER'S IDEA: ${prompt}

Create an optimized prompt following these best practices:
- Be specific: include subject, composition, action, location, style
- Use camera/photography terms for control: "85mm lens", "low-angle", "golden hour lighting"
- Describe textures, materials, and fine details
- Include mood and atmosphere descriptors
- Keep it 1-3 detailed sentences

IMPORTANT: Respond ONLY with the enhanced prompt itself. No explanations or prefixes.`,
      },
    ],
  })

  return message.content[0].text
}

export const listPromptStyles = () =>
  Object.entries(styleInstructions).map(([id, description]) => ({ id, description }))
