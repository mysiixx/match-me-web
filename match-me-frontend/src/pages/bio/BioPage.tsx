import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Typography, Box, Paper, LinearProgress, Slider, Alert } from "@mui/material";
import { SubmitButton } from "../../components/ui/SubmitButton";
import { useAuth } from "../../features/auth/UseAuth";
import { QUIZ_QUESTIONS } from "../../data/quizQuestions";
import { submitQuiz } from "../../api/profile";
import {useOnboarding} from "../../features/onboarding/useOnboarding.ts";

function BioPage() {
    const navigate = useNavigate();
    const { accessToken } = useAuth();
    const refreshOnboardingStatus = useOnboarding().refreshOnboardingStatus;

    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [currentValue, setCurrentValue] = useState<number>(5);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    const question = QUIZ_QUESTIONS[currentIndex];
    const isLastQuestion = currentIndex === QUIZ_QUESTIONS.length - 1;
    const progress = ((currentIndex) / QUIZ_QUESTIONS.length) * 100;

    const handleNext = async () => {
        const newAnswers = { ...answers, [question.id]: currentValue };
        setAnswers(newAnswers);

        if (!isLastQuestion) {
            setCurrentIndex(prev => prev + 1);
            setCurrentValue(5);
        } else {
            await calculateAndSubmit(newAnswers);
        }
    };

    const calculateAndSubmit = async (finalAnswers: Record<number, number>) => {
        if (!accessToken) return;
        setIsSubmitting(true);
        setError("");

        const answersArray = QUIZ_QUESTIONS.map(q => finalAnswers[q.id]);

        try {
            await submitQuiz(accessToken, answersArray);
            await refreshOnboardingStatus();
            navigate("/profile");
        } catch (err) {
            setError("Failed to save quiz results. " + (err as Error).message);
            setIsSubmitting(false);
        }
    };

    return (
        <Container maxWidth="sm" sx={{ py: 6 }}>
            <Box sx={{ mb: 4 }}>
                <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 'bold' }}>
                    Question {currentIndex + 1} of {QUIZ_QUESTIONS.length}
                </Typography>
                <LinearProgress
                    variant="determinate"
                    value={progress}
                    sx={{ height: 10, borderRadius: 5, mt: 1 }}
                />
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <Paper elevation={3} sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
                <Typography variant="h5" component="h1" gutterBottom sx={{ minHeight: '80px', fontWeight: '500' }}>
                    "{question.text}"
                </Typography>

                <Box sx={{ mt: 6, mb: 4, px: 2 }}>
                    <Slider
                        value={currentValue}
                        onChange={(_, newValue) => setCurrentValue(newValue as number)}
                        step={1}
                        marks={[
                            { value: 1, label: 'Strongly Disagree' },
                            { value: 5, label: 'Neutral' },
                            { value: 10, label: 'Strongly Agree' }
                        ]}
                        min={1}
                        max={10}
                        valueLabelDisplay="auto"
                        sx={{
                            '& .MuiSlider-markLabel': { fontSize: '0.75rem', color: 'text.secondary' }
                        }}
                    />
                </Box>

                <SubmitButton
                    text={isLastQuestion ? "Complete Discovery" : "Next Question"}
                    isLoading={isSubmitting}
                    onClick={handleNext}
                    fullWidth
                    size="large"
                />
            </Paper>
        </Container>
    );
}

export default BioPage;
