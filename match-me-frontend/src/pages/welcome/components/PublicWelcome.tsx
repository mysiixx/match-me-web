import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';

import { AuthForm } from '../../../features/auth/AuthForm';

import type { CardType } from './cardTypes.ts';

/**
 * TODO
 * - Maybe add privacy section?
 */

function PublicWelcome() {
    const [authMode, setAuthMode] = useState<"Sign In" | "Register" | null>(null);

    const cardData: CardType[] = [
        { n: "1", title: "Build your profile", body: "Share your interests, personality and what you're looking for in the about me section." },
        { n: "2", title: "Get matched", body: "We show the most compatible people close to you based on 6 personality archetype scores" },
        { n: "3", title: "Connect and chat", body: "Send a request. Once accepted start a conversation" },
    ];

    return (
        <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>

            {/* Top bar */}
            <Box sx={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "space-between", px: 2, py: 1.5, borderBottom: "1px solid lightgray" }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1.5, cursor: "default" }}>
                    <Avatar alt="Archetype Match" src="/logo.png"></Avatar>
                    <Typography
                        variant="h6"
                        sx={{
                            display: {
                                xs: "none"
                            },
                            "@media (min-width: 350px)": {
                                display: "block"
                            }
                        }}>
                        Archetype Match
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1}>
                    <Button onClick={() => setAuthMode("Sign In")} variant="outlined" size="small">Sign in</Button>
                    <Button onClick={() => setAuthMode("Register")} variant="outlined" size="small">Create account</Button>
                </Stack>
            </Box>

            {/* Hero */}
            <Box sx={{ textAlign: "center", display: "flex", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", my: 6 }}>
                <Typography variant="h4" gutterBottom sx={{ maxWidth: 400 }}>
                    Find people who align with your archetype
                </Typography>
                <Typography sx={{ maxWidth: 400, mx: "auto", mb: 4 }}>
                    Archetype Match lets you find people close to you based on archetype compatibility
                </Typography>

                <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", flexWrap: "wrap" }}>
                    <Button onClick={() => setAuthMode("Sign In")} variant="outlined">Sign in</Button>
                    <Button onClick={() => setAuthMode("Register")} variant="outlined">Create account</Button>
                </Box>
            </Box>

            {/* How it works */}
            <Box sx={{ px: 3, py: 4, width: "100%", borderTop: "1px solid lightgray" }}>
                <Box sx={{ maxWidth: 800, mx: "auto" }}>
                    <Typography variant="h6" sx={{ mb: 2.5, letterSpacing: "0.1em", textAlign: "center", textTransform: "uppercase", fontWeight: 600 }}>
                        How it works
                    </Typography>
                    <Grid container spacing={2}>
                        {cardData.map(card => (
                            <Grid size={{ xs: 12, sm: 4, md: 4 }} key={card.n} sx={{ display: "flex", justifyContent: "center" }}>
                                <Card variant="outlined" sx={{ maxWidth: 250, width: "100%", height: "100%", borderRadius: 2 }}>
                                    <CardContent>
                                        <Avatar sx={{ p: 2, mb: 1.5, width: 32, height: 32, bgcolor: "lightgray", color: "text.secondary", fontSize: 15, fontWeight: 700 }}>
                                            {card.n}
                                        </Avatar>
                                        <Typography variant="subtitle2" gutterBottom>
                                            {card.title}
                                        </Typography>
                                        <Typography variant="body2" color="textSecondary" sx={{ lineHeight: 1.5 }}>
                                            {card.body}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            </Box>

            {/* Auth Modal */}
            <Dialog open={authMode !== null} onClose={() => setAuthMode(null)} fullWidth maxWidth="xs">
                <DialogTitle>{authMode}</DialogTitle>
                <DialogContent>
                    {authMode && <AuthForm initialMode={authMode} onSuccess={() => setAuthMode(null)} />}
                </DialogContent>
            </Dialog>
        </Box>
    );
}

export default PublicWelcome;