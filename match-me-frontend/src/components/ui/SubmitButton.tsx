import { Button, CircularProgress, type ButtonProps } from "@mui/material";

interface SubmitButtonProps extends ButtonProps {
    isLoading: boolean;
    text: string;
}

export function SubmitButton({ isLoading, text, ...props }: SubmitButtonProps) {
    return (
        <Button
            type="submit"
            variant="contained"
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading ? (
                <CircularProgress size={24} color="inherit" />
            ) : (
                text
            )}
        </Button>
    );
}