import Box from "@mui/material/Box";


function TypingIndicator() {

    return (
        <Box
            sx={{
                padding: "25px",
                display: "flex",
                justifyContent: "start",
                gap: 0.5,
                "@keyframes typingDot": {
                    "0%, 80%, 100%": { transform: "translateY(0)", opacity: 0.4 },
                    "40%": { transform: "translateY(-4px)", opacity: 1 },
                },
            }}
        >
            {[0, 1, 2].map((index) => (
                <Box
                    key={index}
                    sx={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        bgcolor: "text.secondary",
                        animation: "typingDot 1.2s infinite ease-in-out",
                        animationDelay: `${index * 0.15}s`,
                    }}
                />
            ))}
        </Box>
    )
}
export default TypingIndicator;