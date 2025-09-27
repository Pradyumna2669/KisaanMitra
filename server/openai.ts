import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface GovernmentSchemeRecommendation {
  suitabilityScore: number;
  reasoning: string;
  eligibilityMatch: boolean;
}

export interface CropSuggestion {
  crop: string;
  suitabilityScore: number;
  reasoning: string;
  expectedYield: string;
  profitability: string;
}

export interface DiseaseDetectionResult {
  diseaseName: string;
  confidence: number;
  symptoms: string[];
  treatment: string;
  prevention: string;
}

export async function getSchemeRecommendations(
  farmerProfile: {
    state: string;
    landSize: string;
    crops: string[];
    annualIncome: string;
  },
  availableSchemes: any[]
): Promise<{ recommendations: GovernmentSchemeRecommendation[]; schemeIds: string[] }> {
  const prompt = `You are an expert in Indian government agricultural schemes. Analyze the farmer profile and available schemes to provide recommendations.

Farmer Profile:
- State: ${farmerProfile.state}
- Land Size: ${farmerProfile.landSize}
- Main Crops: ${farmerProfile.crops.join(', ')}
- Annual Income Range: ${farmerProfile.annualIncome}

Available Government Schemes:
${availableSchemes.map((scheme, index) => `
${index + 1}. ${scheme.name}
   Category: ${scheme.category}
   Eligibility: ${scheme.eligibilityCriteria}
   Benefits: ${scheme.benefits}
   Target States: ${scheme.targetStates?.join(', ') || 'All India'}
   Target Land Sizes: ${scheme.targetLandSizes?.join(', ') || 'All'}
   Target Income Ranges: ${scheme.targetIncomeRanges?.join(', ') || 'All'}
`).join('\n')}

For each scheme, analyze if the farmer is eligible and provide:
1. suitabilityScore (0-100): How suitable this scheme is for the farmer
2. reasoning: Why this scheme is suitable or not suitable
3. eligibilityMatch: Boolean if farmer meets eligibility criteria

Return only the top 5 most suitable schemes in JSON format:
{
  "recommendations": [
    {
      "schemeIndex": 0,
      "suitabilityScore": 95,
      "reasoning": "Detailed explanation of why this scheme is suitable",
      "eligibilityMatch": true
    }
  ]
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert agricultural advisor specializing in Indian government schemes. Provide accurate, helpful recommendations based on farmer profiles."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || '{"recommendations": []}');
    
    return {
      recommendations: result.recommendations || [],
      schemeIds: result.recommendations?.map((rec: any) => availableSchemes[rec.schemeIndex]?.id).filter(Boolean) || []
    };
  } catch (error) {
    console.error("Error getting scheme recommendations:", error);
    throw new Error("Failed to get scheme recommendations");
  }
}

export async function getCropSuggestions(
  location: string,
  soilType: string,
  season: string,
  landSize: string
): Promise<CropSuggestion[]> {
  const prompt = `You are an expert agricultural advisor for Indian farming conditions. Suggest the best crops for the given conditions.

Farming Conditions:
- Location: ${location}
- Soil Type: ${soilType}
- Season: ${season}
- Land Size: ${landSize}

Consider:
1. Climate suitability for the location
2. Soil compatibility
3. Seasonal appropriateness
4. Market demand and profitability
5. Water requirements
6. Suitable for the given land size

Provide top 5 crop suggestions with detailed analysis in JSON format:
{
  "suggestions": [
    {
      "crop": "Rice",
      "suitabilityScore": 85,
      "reasoning": "Detailed explanation of why this crop is suitable",
      "expectedYield": "Expected yield per hectare",
      "profitability": "Expected profitability assessment"
    }
  ]
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert agricultural advisor with deep knowledge of Indian farming practices, climate, and soil conditions."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || '{"suggestions": []}');
    return result.suggestions || [];
  } catch (error) {
    console.error("Error getting crop suggestions:", error);
    throw new Error("Failed to get crop suggestions");
  }
}

export async function analyzePlantDisease(base64Image: string): Promise<DiseaseDetectionResult> {
  const prompt = `You are an expert plant pathologist specializing in crop diseases common in India. Analyze this image of a plant leaf and identify any diseases.

If you detect a disease, provide:
1. Disease name (scientific and common name)
2. Confidence level (0-100)
3. Observable symptoms
4. Treatment recommendations (including organic and chemical options)
5. Prevention measures

If no disease is detected, indicate that the plant appears healthy.

Respond in JSON format:
{
  "diseaseName": "Disease name or 'Healthy plant'",
  "confidence": 85,
  "symptoms": ["List of observable symptoms"],
  "treatment": "Detailed treatment recommendations",
  "prevention": "Prevention measures for future"
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert plant pathologist with extensive knowledge of crop diseases in Indian agriculture."
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return {
      diseaseName: result.diseaseName || "Unable to analyze",
      confidence: Math.max(0, Math.min(100, result.confidence || 0)),
      symptoms: result.symptoms || [],
      treatment: result.treatment || "No treatment recommendations available",
      prevention: result.prevention || "No prevention measures available"
    };
  } catch (error) {
    console.error("Error analyzing plant disease:", error);
    throw new Error("Failed to analyze plant disease");
  }
}

export async function calculateCropProfitability(
  crop: string,
  landArea: number,
  costs: {
    seeds: number;
    fertilizer: number;
    labor: number;
    machinery: number;
    irrigation: number;
    other: number;
  },
  location: string
): Promise<{
  estimatedYield: number;
  grossIncome: number;
  totalCosts: number;
  netProfit: number;
  profitMargin: number;
  breakdownAnalysis: string;
}> {
  const totalCosts = Object.values(costs).reduce((sum, cost) => sum + cost, 0);

  const prompt = `You are an expert agricultural economist specializing in Indian farming. Calculate the profitability analysis for the given crop and costs.

Crop Details:
- Crop: ${crop}
- Land Area: ${landArea} hectares
- Location: ${location}

Input Costs:
- Seeds: ₹${costs.seeds}
- Fertilizer: ₹${costs.fertilizer}
- Labor: ₹${costs.labor}
- Machinery: ₹${costs.machinery}
- Irrigation: ₹${costs.irrigation}
- Other: ₹${costs.other}
- Total Input Costs: ₹${totalCosts}

Based on current market conditions and typical yields for this crop in the region, provide:
1. Expected yield (in quintals)
2. Current market price per quintal
3. Gross income calculation
4. Net profit calculation
5. Profit margin percentage
6. Detailed breakdown and recommendations

Respond in JSON format:
{
  "estimatedYield": 45.5,
  "marketPricePerQuintal": 2150,
  "grossIncome": 97825,
  "totalCosts": ${totalCosts},
  "netProfit": 45825,
  "profitMargin": 46.8,
  "breakdownAnalysis": "Detailed analysis with recommendations for optimization"
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert agricultural economist with deep knowledge of Indian crop markets, yields, and farming economics."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      estimatedYield: result.estimatedYield || 0,
      grossIncome: result.grossIncome || 0,
      totalCosts: totalCosts,
      netProfit: (result.grossIncome || 0) - totalCosts,
      profitMargin: result.profitMargin || 0,
      breakdownAnalysis: result.breakdownAnalysis || "Analysis not available"
    };
  } catch (error) {
    console.error("Error calculating crop profitability:", error);
    throw new Error("Failed to calculate crop profitability");
  }
}
