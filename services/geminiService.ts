import { GoogleGenAI, GenerateContentResponse, Part } from "@google/genai";
import { GigConfig } from "../types";

// Enhanced system instruction for superior quality and readability
const SYSTEM_INSTRUCTION = `
You are a Senior Art Director at a premium design agency.
Your goal is to create a "Fiverr Gig Thumbnail" that looks like it was designed by a human professional in Photoshop, NOT a generic AI generation.

CRITICAL VISUAL RULES:
1. **Anti-Artificial Aesthetic**: Avoid the "shiny," "plastic," or "hyper-saturated" look common in AI art. Use **MATTE textures**, **soft diffused lighting**, and **natural tones**.
2. **Text Clarity**: Text must look like a vector layer added in post-production. It should be flat, sharp, and 100% legible. No "melting" letters or weird 3D extrusions on the text itself.
3. **Photography vs. Render**: Prefer "Commercial Studio Photography" aesthetics over "3D Renders". If 3D elements are needed (like icons), they must look like premium glass/metal, not plastic toys.
4. **Composition**: Keep it clean. Negative space is essential for the text to pop.
`;

const buildPrompt = (config: GigConfig): string => {
  const { serviceTitle, niche, techStack, theme, includeHuman, focusMode, fontFamily, referenceImage, mode, customPrompt } = config;

  // Instruction if a reference image is present (Common to both modes)
  const referenceInstruction = referenceImage 
    ? "**REFERENCE IMAGE**: Use the attached image as a strict guide for Composition and Color Palette. Maintain the visual vibe of the reference." 
    : "";

  const negativePrompt = `
**Negative Prompt (What to Avoid)**:
(Artificial look, plastic skin, wax skin, cartoon, illustration, drawing, painting, oversaturated colors, neon overload, messy text, misspelled text, melting letters, weird hands, extra fingers, low resolution, blurry, distorted UI, uncanny valley, CGI artifacts).
`;

  // --- CUSTOM MODE ---
  if (mode === 'custom') {
    return `
${SYSTEM_INSTRUCTION}

${referenceInstruction}

**USER CUSTOM PROMPT**:
${customPrompt}

**Style Overrides (To ensure Quality)**:
Even though this is a custom prompt, ensure the output follows the **Anti-Artificial Aesthetic** rules.
- Use Photorealistic textures (matte, grain) unless the user explicitly asked for 3D/Cartoon.
- Ensure any text mentioned in the prompt is legible and sharp.
- Lighting should be cinematic and professional.

${negativePrompt}
`;
  }

  // --- STRUCTURED MODE (Existing Logic) ---

  // Dynamic visual elements based on Niche - tuned for Realism
  let nicheVisuals = "";
  switch (niche) {
    case 'Real Estate':
      nicheVisuals = "Architectural Digest style photography. A modern luxury villa interior with floor-to-ceiling windows. Natural sunlight, soft shadows, realistic furniture textures. No cartoonish colors.";
      break;
    case 'SaaS':
      nicheVisuals = "Clean, minimal workspace. A MacBook Pro on a wooden or matte white desk. Screen showing a crisp, white UI dashboard. Soft depth of field (bokeh) background. Apple marketing aesthetic.";
      break;
    case 'E-commerce':
      nicheVisuals = "Commercial product photography. A podium with soft studio lighting. Minimalist background. High-end retail vibe. Sharp focus on the central subject.";
      break;
    case 'Crypto/Web3':
      nicheVisuals = "Abstract financial technology. Glass blocks on a dark surface, but photorealistic glass refraction, not glowing neon lines. Sophisticated dark blue and silver tones.";
      break;
    case 'Health & Fitness':
      nicheVisuals = "Lifestyle photography. A bright, airy yoga studio or gym space. Natural light flooding in. Real wood textures, plants. Fresh and organic feel.";
      break;
    default:
      nicheVisuals = "Professional office environment. blurred background of a glass-walled meeting room. Focus on a premium desk setup.";
      break;
  }

  // Dynamic style adjustments based on Focus Mode
  let styleFocus = "";
  let iconStyle = ""; 

  switch (focusMode) {
    case 'Tech Focus':
      styleFocus = "Close-up macro photography of a screen. Crisp pixels. Authentic code editor view.";
      iconStyle = "Flat, vector-style icons (SVG look) floating subtly. Clean edges, no weird 3D warping.";
      break;
    case 'Luxury Focus':
      styleFocus = "High-fashion editorial lighting. Gold accents, marble textures, rich contrast.";
      iconStyle = "Embossed metallic icons with realistic reflections. Jewelry photography quality.";
      break;
    default: // Business Focus
      styleFocus = "Corporate stock photography style. Trustworthy, clean, bright.";
      iconStyle = "Modern, flat UI icons with soft drop shadows. Material Design style.";
      break;
  }

  const humanPrompt = includeHuman
    ? "Includes a professional human subject. **CRITICAL**: Skin texture must have pores and natural imperfections. NO smooth plastic skin. Natural studio lighting on the face. Warm skin tones."
    : "No people. Focus on the object and environment.";

  // Lighting logic optimized for realism
  const lighting = theme === 'Dark' 
    ? "Soft cinematic lighting. Cool rim light, but deep, rich blacks (OLED style). No excessive neon glow."
    : "Natural window light (Golden Hour) or softbox studio lighting. Bright, clean, white tones. No harsh shadows.";

  // Text color logic
  const textColor = theme === 'Dark' ? "Pure White (#FFFFFF)" : "Deep Navy Blue (#0F172A)";
  
  // Text effect logic - strictly defined as 2D
  const textEffect = theme === 'Dark' 
    ? "Subtle drop shadow for lift. NO glowing edges." 
    : "Strong drop shadow to detach from background.";

  return `
${SYSTEM_INSTRUCTION}

${referenceInstruction}

**Subject**: A professional Fiverr gig image for "${serviceTitle}".

**Visual Style**:
- **Aesthetic**: Photorealistic, Commercial Photography, High-End Magazine.
- **Texture**: Matte, Grain, Texture (Wood, Metal, Glass, Fabric). **AVOID PLASTIC LOOK**.
- **Camera**: 85mm Portrait Lens (flattering compression).
- **Lighting**: ${lighting}

**Scene Details**:
- **Background**: ${nicheVisuals}
- **Focus**: ${styleFocus}
- **Human**: ${humanPrompt}

**TYPOGRAPHY (MUST LOOK LIKE GRAPHIC DESIGN LAYER)**:
The text "${serviceTitle.toUpperCase()}" must appear as a **Sharp Vector Overlay**.
1. **Font**: ${fontFamily} (Extra Bold).
2. **Color**: ${textColor}.
3. **Finish**: Flat, 2D, Sharp. **DO NOT render the text as a 3D object inside the scene.** It should look like a title added in Photoshop.
4. **Readability**: Maximum contrast. ${textEffect}

**Icons**:
${iconStyle}
Icons: ${techStack.join(', ')}.

${negativePrompt}
`;
};

const extractImage = (response: GenerateContentResponse): string => {
  if (!response.candidates || response.candidates.length === 0) {
    throw new Error("No candidates returned. The request might have been blocked by safety settings.");
  }
  
  for (const part of response.candidates[0].content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image data found in the response. The model may have generated text instead of an image.");
};

export const generateGigImage = async (config: GigConfig): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = buildPrompt(config);

  const parts: Part[] = [];
  
  if (config.referenceImage) {
    const matches = config.referenceImage.match(/^data:(.+);base64,(.+)$/);
    if (matches) {
      parts.push({
        inlineData: {
          mimeType: matches[1],
          data: matches[2],
        },
      });
    }
  }
  
  parts.push({ text: prompt });

  try {
    console.log("Attempting generation with gemini-3-pro-image-preview...");
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: parts },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K", 
        },
      },
    });
    return extractImage(response);
  } catch (error: any) {
    const errStr = JSON.stringify(error) + (error.message || "");
    const isPermissionError = errStr.includes("403") || errStr.includes("PERMISSION_DENIED") || errStr.includes("not have permission");
    const isNotFoundError = errStr.includes("404") || errStr.includes("not found");

    if (isPermissionError || isNotFoundError) {
      console.warn("Gemini 3 Pro failed. Falling back to Gemini 2.5 Flash Image.");
      try {
        const fallbackResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: parts },
          config: {
            imageConfig: {
              aspectRatio: "1:1",
            },
          },
        });
        return extractImage(fallbackResponse);
      } catch (fallbackError) {
        console.error("Fallback generation failed:", fallbackError);
        throw fallbackError;
      }
    }
    console.error("Gemini API Error:", error);
    throw error;
  }
};