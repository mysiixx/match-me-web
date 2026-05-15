import {Box, Button, Container, Paper, Typography} from "@mui/material";
import {useNavigate} from "react-router-dom";

function NotFoundPage() {
    const navigate = useNavigate();

    return (
        <Container
            sx={{
                minHeight: 600,
                py: 8,
                my: 8,
                borderRadius: 2,
                backgroundImage: "url('/404-background-image.png')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                textAlign: "center",
            }}>
            <Paper
                elevation={2}
                sx={{
                    padding: 4,
                    borderRadius: 2,
                    maxWidth: 600,
                    overflow: 'hidden'
                }}>
                <Box sx={{mb: 3}}>
                    <Typography variant="h2" sx={{fontWeight: 800}}>
                        404
                    </Typography>
                    <Typography variant="h5" sx={{mt: 1}}>
                        Page not found
                    </Typography>
                    <Typography color="text.secondary" sx={{mt: 2}}>
                        This page does not exist or is no longer available.
                    </Typography>
                </Box>

                <Button variant="contained" onClick={() => navigate("/")}>
                    Back to home
                </Button>
            </Paper>
        </Container>
    );
}

export default NotFoundPage;