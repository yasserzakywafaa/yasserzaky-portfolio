"use client";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { useState, useTransition } from "react";

import PageContainer from "@/src/components/PageContainer/PageContainer";
import { generateChatCompletion } from "@/src/actions/ai";
import { trackEvent } from "@/src/lib/utils/ga4";

const AiChatDemo = () => {
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!prompt.trim() || isPending) return;

    trackEvent("demo_ai_submit", {
      prompt_length: prompt.trim().length,
      page_path: "/demo/ai",
    });

    setError("");
    setAnswer("");

    startTransition(async () => {
      const result = await generateChatCompletion({ prompt });
      if (result.success) {
        setAnswer(result.content);
      } else {
        setError(result.error);
      }
    });
  };

  return (
    <PageContainer className="ai-demo-page">
      <Container
        sx={{
          pt: { xs: 8, md: 12 },
          pb: { xs: 6, md: 8 },
          maxWidth: "900px",
        }}
      >
        <Typography variant="h2" component="h1" color="primary" gutterBottom>
          AI Demo
        </Typography>

        <Typography
          variant="body1"
          sx={{
            color: "text.secondary",
            mb: 4
          }}>
          This calls the <code>generateChatCompletion</code> server action,
          which routes the request to OpenRouter using the OpenAI SDK.
        </Typography>

        <Box component="form" onSubmit={handleSubmit} sx={{ mb: 4 }}>
          <TextField
            fullWidth
            multiline
            minRows={3}
            label="Prompt"
            placeholder="Ask the model anything..."
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            disabled={isPending}
            sx={{ mb: 2 }}
          />

          <Button
            type="submit"
            variant="contained"
            disabled={isPending || !prompt.trim()}
            startIcon={
              isPending ? <CircularProgress size={18} color="inherit" /> : null
            }
          >
            {isPending ? "Generating..." : "Generate"}
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {answer && (
          <Paper
            variant="outlined"
            sx={{ p: 3, whiteSpace: "pre-wrap", lineHeight: 1.7 }}
          >
            <Typography variant="body1">{answer}</Typography>
          </Paper>
        )}
      </Container>
    </PageContainer>
  );
};

export default AiChatDemo;
