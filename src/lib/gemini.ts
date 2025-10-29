import { GoogleGenerativeAI } from "@google/generative-ai";
import { Document } from "@langchain/core/documents";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Use a free-tier model name for text generation
const textModel = genAI.getGenerativeModel({
  model: "gemini-2.5-flash-lite"
});

// function to generate the summary of the commit from the commit hash 
export const aiSummariseCommit = async (diff: string) => {
  const response = await textModel.generateContent([
    `Analyze the following code diff and provide a concise point-wise summary of the changes made. If you are unable to provide the response, give a brief message explaining why.\n\n${diff}`
  ]);
  return response.response.text();
};

export async function summariseCode(doc: Document) {
  console.log("Getting summary for", doc.metadata.source);
  try {
    const code = doc.pageContent.slice(0, 100000); // limiting to 100000 characters

    const response = await textModel.generateContent([
      `You are an intelligent senior software engineer who specialises in onboarding junior software engineers onto projects.`,
      `You are onboarding a junior software engineer and explaining to them the purpose of the ${doc.metadata.source} file.
      Here is the code:
      ---
      ${code}
      ---
      Give a summary of the code above.`
    ]);

    return response.response.text();
  } catch (error) {
    return '';
  }
}

// function to generate embeddings — use the same model as before
export async function generateEmbedding(summary: string) {
  const embedModel = genAI.getGenerativeModel({
    model: "text-embedding-004"
  });
  const result = await embedModel.embedContent(summary);
  const embedding = result.embedding;
  return embedding.values;
}